import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  installFinApiMocks,
  seedFinSession,
} from "./fixtures/fin-ui-fixtures";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EVIDENCE_DIR = path.resolve(__dirname, "../../test-results/ui-evidence");
const KNOWN_DEBT_PATH = path.resolve(__dirname, "./axe-known-debt.json");

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, screenshot: true },
  { name: "mobile", width: 390, height: 844, screenshot: true },
  { name: "compact", width: 320, height: 640, screenshot: false },
] as const;

const THEMES = ["light", "dark"] as const;

interface AxeWaiver {
  surface?: string;
  theme?: string;
  ruleId: string;
  selector?: string;
  wave?: string;
}

interface OverflowWaiver {
  surface?: string;
  viewport?: string;
  wave?: string;
}

interface KnownDebtConfig {
  waivers: AxeWaiver[];
  overflowWaivers: OverflowWaiver[];
}

interface EvidenceEntry {
  surface: string;
  viewport: string;
  width: number;
  height: number;
  theme: string;
  overflow: { scrollWidth: number; innerWidth: number; waived: boolean };
  axe: { totalViolations: number; waivedCount: number } | null;
  screenshot: string | null;
}

function loadKnownDebt(): KnownDebtConfig {
  if (!fs.existsSync(KNOWN_DEBT_PATH)) {
    return { waivers: [], overflowWaivers: [] };
  }
  const parsed = JSON.parse(
    fs.readFileSync(KNOWN_DEBT_PATH, "utf8"),
  ) as Partial<KnownDebtConfig>;
  return {
    waivers: Array.isArray(parsed.waivers) ? parsed.waivers : [],
    overflowWaivers: Array.isArray(parsed.overflowWaivers)
      ? parsed.overflowWaivers
      : [],
  };
}

function isAxeWaived(
  waivers: AxeWaiver[],
  surface: string,
  theme: string,
  ruleId: string,
  targetSelector: string,
): boolean {
  return waivers.some((w) => {
    const surfaceOk = !w.surface || w.surface === "*" || w.surface === surface;
    const themeOk = !w.theme || w.theme === "*" || w.theme === theme;
    const ruleOk = w.ruleId === ruleId;
    const selectorOk = !w.selector || targetSelector.includes(w.selector);
    return surfaceOk && themeOk && ruleOk && selectorOk;
  });
}

function isOverflowWaived(
  overflowWaivers: OverflowWaiver[],
  surface: string,
  viewport: string,
): boolean {
  return overflowWaivers.some((w) => {
    const surfaceOk = !w.surface || w.surface === "*" || w.surface === surface;
    const vpOk = !w.viewport || w.viewport === "*" || w.viewport === viewport;
    return surfaceOk && vpOk;
  });
}

function recordEvidence(entry: EvidenceEntry) {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const manifestPath = path.join(EVIDENCE_DIR, "manifest.json");
  let items: EvidenceEntry[] = [];
  if (fs.existsSync(manifestPath)) {
    try {
      items = JSON.parse(
        fs.readFileSync(manifestPath, "utf8"),
      ) as EvidenceEntry[];
    } catch {
      items = [];
    }
  }
  const idx = items.findIndex(
    (x) =>
      x.surface === entry.surface &&
      x.viewport === entry.viewport &&
      x.theme === entry.theme,
  );
  if (idx >= 0) items[idx] = entry;
  else items.push(entry);
  fs.writeFileSync(manifestPath, JSON.stringify(items, null, 2), "utf8");
}

async function disableAnimations(page: Page) {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-duration: 0s !important;
        transition-duration: 0s !important;
      }
    `,
  });
}

async function assertZeroHorizontalOverflow(
  page: Page,
  surface: string,
  viewportName: string,
) {
  const { overflowWaivers } = loadKnownDebt();
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  const waived = isOverflowWaived(overflowWaivers, surface, viewportName);

  if (!waived) {
    expect(
      metrics.scrollWidth,
      `Overflow horizontal em "${surface}" (${viewportName}): scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
    ).toBeLessThanOrEqual(metrics.innerWidth + 1);
  }

  return { ...metrics, waived };
}

async function assertMobileInputFontSize(page: Page, surface: string) {
  const smallInputs = await page.evaluate(() => {
    const bad: Array<{ tag: string; id: string; cls: string; fontSize: number }> =
      [];
    const nodes = document.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >("input, select, textarea");

    for (const el of nodes) {
      if (
        el.type === "hidden" ||
        el.type === "checkbox" ||
        el.type === "radio" ||
        el.disabled
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const fsPx = Number.parseFloat(style.fontSize);
      if (!Number.isNaN(fsPx) && fsPx < 15.5) {
        bad.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || "",
          cls: String(el.className || "").slice(0, 60),
          fontSize: fsPx,
        });
      }
    }
    return bad;
  });

  expect(
    smallInputs,
    `Inputs visíveis com font-size < 16px no mobile em "${surface}" (causa auto-zoom iOS): ${JSON.stringify(smallInputs)}`,
  ).toEqual([]);
}

async function runAxeAudit(
  page: Page,
  surface: string,
  theme: string,
  { throwOnFailure = true }: { throwOnFailure?: boolean } = {},
) {
  const { waivers } = loadKnownDebt();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();

  const blocking: Array<{
    surface: string;
    theme: string;
    ruleId: string;
    impact: string | null | undefined;
    target: string;
    summary: string;
  }> = [];
  let waivedCount = 0;

  for (const v of results.violations) {
    if (v.impact !== "critical" && v.impact !== "serious") continue;
    for (const node of v.nodes) {
      const target = (node.target || []).join(" ");
      if (isAxeWaived(waivers, surface, theme, v.id, target)) {
        waivedCount += 1;
        continue;
      }
      blocking.push({
        surface,
        theme,
        ruleId: v.id,
        impact: v.impact,
        target,
        summary: node.failureSummary || v.help,
      });
    }
  }

  if (throwOnFailure) {
    expect(
      blocking,
      `Violações WCAG AA (${blocking.length}) em "${surface}" (${theme}):\n${JSON.stringify(blocking, null, 2)}`,
    ).toEqual([]);
  }

  return {
    totalViolations: results.violations.length,
    waivedCount,
    blocking,
  };
}

function attachPageErrorCollector(page: Page) {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  return pageErrors;
}

async function auditSurfaceAcrossViewports(
  page: Page,
  surface: string,
  theme: "light" | "dark",
) {
  const allAxeBlocking: Array<Record<string, unknown>> = [];

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(120);

    const overflow = await assertZeroHorizontalOverflow(page, surface, vp.name);
    if (vp.name === "mobile") {
      await assertMobileInputFontSize(page, surface);
    }

    let axe: { totalViolations: number; waivedCount: number } | null = null;
    if (vp.name === "desktop") {
      const audit = await runAxeAudit(page, surface, theme, {
        throwOnFailure: false,
      });
      allAxeBlocking.push(...audit.blocking);
      axe = {
        totalViolations: audit.totalViolations,
        waivedCount: audit.waivedCount,
      };
    }

    let screenshotFile: string | null = null;
    if (vp.screenshot) {
      fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
      screenshotFile = `${surface}-${vp.name}-${theme}.png`;
      await page.screenshot({
        path: path.join(EVIDENCE_DIR, screenshotFile),
        fullPage: false,
      });
    }

    recordEvidence({
      surface,
      viewport: vp.name,
      width: vp.width,
      height: vp.height,
      theme,
      overflow,
      axe,
      screenshot: screenshotFile,
    });
  }

  return allAxeBlocking;
}

test.describe("UI Finish Gate — Camada 1 Determinística (FinControl)", () => {
  for (const theme of THEMES) {
    test(`Superfície auth-logout (/auth/logout-callback) — tema ${theme}`, async ({
      page,
    }) => {
      const pageErrors = attachPageErrorCollector(page);
      await seedFinSession(page, { theme, authenticated: false });
      await installFinApiMocks(page);

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/auth/logout-callback", { waitUntil: "domcontentloaded" });
      await expect(
        page.getByRole("heading", { name: "Sessão encerrada com sucesso" }),
      ).toBeVisible();
      await disableAnimations(page);
      await page.evaluate(() => document.fonts.ready);

      const axeBlocking = await auditSurfaceAcrossViewports(
        page,
        "auth-logout",
        theme,
      );

      expect(
        axeBlocking,
        `Violações WCAG AA (${axeBlocking.length}) em auth-logout (${theme}):\n${JSON.stringify(axeBlocking, null, 2)}`,
      ).toEqual([]);
      expect(pageErrors, `Erros JS: ${pageErrors.join(" | ")}`).toEqual([]);
    });

    test(`Superfícies autenticadas (dashboard, transacoes, categorias, relatorios) — tema ${theme}`, async ({
      page,
    }) => {
      const pageErrors = attachPageErrorCollector(page);
      await seedFinSession(page, { theme, authenticated: true });
      await installFinApiMocks(page);

      const allAxeBlocking: Array<Record<string, unknown>> = [];

      // 1. Dashboard
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
      await expect(page.getByText("Saldo Atual")).toBeVisible();
      await expect(page.getByText("Gastos por categoria")).toBeVisible();
      await disableAnimations(page);
      await page.evaluate(() => document.fonts.ready);
      allAxeBlocking.push(
        ...(await auditSurfaceAcrossViewports(page, "dashboard", theme)),
      );

      // 2. Transações
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/transacoes", { waitUntil: "domcontentloaded" });
      await expect(page.getByText("Supermercado")).toBeVisible();
      await disableAnimations(page);
      await page.evaluate(() => document.fonts.ready);
      allAxeBlocking.push(
        ...(await auditSurfaceAcrossViewports(page, "transacoes", theme)),
      );

      // 3. Categorias
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/categorias", { waitUntil: "domcontentloaded" });
      await expect(page.getByText("Alimentação")).toBeVisible();
      await disableAnimations(page);
      await page.evaluate(() => document.fonts.ready);
      allAxeBlocking.push(
        ...(await auditSurfaceAcrossViewports(page, "categorias", theme)),
      );

      // 4. Relatórios
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/relatorios", { waitUntil: "domcontentloaded" });
      await expect(page.locator("header")).toBeVisible();
      await disableAnimations(page);
      await page.evaluate(() => document.fonts.ready);
      allAxeBlocking.push(
        ...(await auditSurfaceAcrossViewports(page, "relatorios", theme)),
      );

      expect(
        allAxeBlocking,
        `Violações WCAG AA (${allAxeBlocking.length}) nas rotas autenticadas (${theme}):\n${JSON.stringify(allAxeBlocking, null, 2)}`,
      ).toEqual([]);
      expect(pageErrors, `Erros JS: ${pageErrors.join(" | ")}`).toEqual([]);
    });

    test(`Superfície modal-nova-despesa (FormNew) — tema ${theme}`, async ({
      page,
    }) => {
      const pageErrors = attachPageErrorCollector(page);
      await seedFinSession(page, { theme, authenticated: true });
      await installFinApiMocks(page);

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
      await expect(page.getByText("Saldo Atual")).toBeVisible();
      await disableAnimations(page);
      await page.evaluate(() => document.fonts.ready);

      await page.getByRole("button", { name: /Novo/i }).click();
      await page.locator(".menu-novo li").filter({ hasText: "Despesa" }).click();
      await expect(page.getByText("Nova Despesa")).toBeVisible();

      const axeBlocking = await auditSurfaceAcrossViewports(
        page,
        "modal-nova-despesa",
        theme,
      );

      expect(
        axeBlocking,
        `Violações WCAG AA (${axeBlocking.length}) em modal-nova-despesa (${theme}):\n${JSON.stringify(axeBlocking, null, 2)}`,
      ).toEqual([]);
      expect(pageErrors, `Erros JS: ${pageErrors.join(" | ")}`).toEqual([]);
    });
  }
});
