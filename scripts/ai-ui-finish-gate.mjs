#!/usr/bin/env node
/**
 * Camada 2 — AI UI Finish Gate Multimodal (docs/ui-guidelines.md §8).
 *
 * Consome `test-results/ui-evidence/manifest.json` + screenshots gerados pelo Playwright,
 * aplica Smart Scope sobre o diff React (`src/**`, `index.html`), valida o modelo contra o
 * catálogo oficial Gemini, envia lotes multimodais (até 3 superfícies / 12 PNGs) com
 * `responseSchema` JSON e emite veredito estruturado `PASS | HOLD | SKIPPED` + relatório
 * Markdown idempotente para PRs.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_EVIDENCE_DIR = path.join(ROOT, "test-results", "ui-evidence");
const DEFAULT_REPORT_DIR = path.join(ROOT, "test-results");
const GUIDELINES_PATH = path.join(ROOT, "docs", "ui-guidelines.md");
export const COMMENT_MARKER = "<!-- ui-ai-finish-gate -->";
export const DEFAULT_MODEL = "gemini-2.5-flash";
export const MAX_SURFACES_PER_BATCH = 3;
const MAX_DIFF_CHARS = 12_000;
const REQUEST_TIMEOUT_MS = Number(process.env.AI_GATE_TIMEOUT_MS) || 90_000;
const MAX_RETRIES = 3;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export const ALL_SURFACES = [
  "auth-login",
  "dashboard",
  "transacoes",
  "categorias",
  "relatorios",
  "modal-nova-despesa",
];

export const MODEL_CATALOG = [
  {
    id: "gemini-2.5-flash",
    inputPerMillionUSD: 0.3,
    outputPerMillionUSD: 2.5,
  },
  {
    id: "gemini-2.5-flash-lite",
    inputPerMillionUSD: 0.1,
    outputPerMillionUSD: 0.4,
  },
  {
    id: "gemini-2.5-pro",
    inputPerMillionUSD: 1.25,
    outputPerMillionUSD: 10.0,
  },
];

export const MODEL_ALIASES = {
  flash: "gemini-2.5-flash",
  "flash-lite": "gemini-2.5-flash-lite",
  pro: "gemini-2.5-pro",
};

export const AI_FINISH_GATE_SCHEMA = {
  type: "OBJECT",
  required: ["decision", "surfaces"],
  properties: {
    decision: { type: "STRING", enum: ["PASS", "HOLD"] },
    surfaces: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: [
          "surface",
          "decision",
          "firstReadObjectObserved",
          "primaryActionObserved",
          "evidence",
          "requiredBeforePass",
          "warnings",
          "keep",
        ],
        properties: {
          surface: { type: "STRING" },
          decision: { type: "STRING", enum: ["PASS", "HOLD"] },
          firstReadObjectObserved: { type: "STRING" },
          primaryActionObserved: { type: "STRING" },
          evidence: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              required: ["issue", "ruleViolated"],
              properties: {
                issue: { type: "STRING" },
                ruleViolated: { type: "STRING" },
              },
            },
          },
          requiredBeforePass: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              required: ["change", "verifyIn"],
              properties: {
                change: { type: "STRING" },
                verifyIn: { type: "STRING" },
              },
            },
          },
          warnings: { type: "ARRAY", items: { type: "STRING" } },
          keep: { type: "ARRAY", items: { type: "STRING" } },
        },
      },
    },
  },
};

export function parseArgs(argv) {
  const opts = {
    base: process.env.UI_DIFF_BASE || "",
    model: process.env.AI_GATE_MODEL || DEFAULT_MODEL,
    enforce: (process.env.AI_GATE_ENFORCE || "advisory").toLowerCase(),
    baseRef: process.env.GITHUB_BASE_REF || "",
    evidenceDir: process.env.AI_GATE_EVIDENCE_DIR || DEFAULT_EVIDENCE_DIR,
    reportDir: process.env.AI_GATE_REPORT_DIR || DEFAULT_REPORT_DIR,
    requireKey: process.env.AI_GATE_REQUIRE_KEY === "true",
    all: false,
  };

  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--base" && argv[i + 1]) {
      opts.base = argv[++i];
    } else if (a === "--model" && argv[i + 1]) {
      opts.model = argv[++i];
    } else if (a === "--enforce" && argv[i + 1]) {
      opts.enforce = argv[++i].toLowerCase();
    } else if (a === "--evidence-dir" && argv[i + 1]) {
      opts.evidenceDir = path.resolve(argv[++i]);
    } else if (a === "--report-dir" && argv[i + 1]) {
      opts.reportDir = path.resolve(argv[++i]);
    } else if (a === "--all") {
      opts.all = true;
    }
  }
  return opts;
}

export function validateCatalogModel(modelId) {
  const clean = String(modelId || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const resolvedId = MODEL_ALIASES[clean] || clean;
  const modelInfo = MODEL_CATALOG.find((m) => m.id === resolvedId);
  if (!modelInfo) {
    const allowed = MODEL_CATALOG.map((m) => m.id).join(", ");
    throw new Error(
      `Modelo "${clean}" fora do MODEL_CATALOG oficial. Permitidos: ${allowed}`,
    );
  }
  return { resolvedModel: resolvedId, modelInfo };
}

/**
 * Smart Scope baseado na topologia React do FinControl (`src/**`, `index.html`).
 */
export function selectTargetSurfaces(
  changedFiles,
  { isReleasePr = false, forceAll = false } = {},
) {
  if (isReleasePr || forceAll) {
    return [...ALL_SURFACES];
  }

  const normalized = (changedFiles || [])
    .map((f) => String(f || "").replace(/\\/g, "/").trim())
    .filter(Boolean);

  const selected = new Set();
  let triggerAll = false;

  for (const file of normalized) {
    if (file !== "index.html" && !file.startsWith("src/")) continue;

    if (
      file === "index.html" ||
      file === "src/App.tsx" ||
      file === "src/main.tsx" ||
      file.startsWith("src/styles/") ||
      file.startsWith("src/Layouts/") ||
      file.startsWith("src/routes/") ||
      file.startsWith("src/components/Header/") ||
      file.startsWith("src/components/SideBar/") ||
      file.startsWith("src/components/Button/") ||
      file.startsWith("src/components/ButtonPill/") ||
      file.startsWith("src/components/InputToggle/") ||
      file.startsWith("src/components/Feedback/") ||
      file.startsWith("src/components/Loader/") ||
      file.startsWith("src/components/SkeletonCustom/")
    ) {
      triggerAll = true;
      break;
    }

    if (
      file === "src/pages/AuthPage.tsx" ||
      file.startsWith("src/components/Auth/")
    ) {
      selected.add("auth-login");
    } else if (
      file === "src/pages/MainPage.tsx" ||
      file.startsWith("src/components/Main/") ||
      file.startsWith("src/components/Dashboards/") ||
      file.startsWith("src/components/Graficos/")
    ) {
      selected.add("dashboard");
    } else if (
      file.startsWith("src/components/CardCategories/") ||
      file.startsWith("src/components/ContainerCategories/")
    ) {
      selected.add("dashboard");
      selected.add("transacoes");
    } else if (
      file === "src/pages/TransacaoPage.tsx" ||
      file.startsWith("src/components/Transacoes/") ||
      file.startsWith("src/components/FilterSection/") ||
      file.startsWith("src/components/Seletor/") ||
      file.startsWith("src/components/Delete/")
    ) {
      selected.add("transacoes");
    } else if (
      file === "src/pages/CategoriaPage.tsx" ||
      file.startsWith("src/components/ContainerCor/") ||
      file.startsWith("src/components/Icone/")
    ) {
      selected.add("categorias");
    } else if (file.startsWith("src/components/Tabela/")) {
      selected.add("transacoes");
      selected.add("categorias");
    } else if (file === "src/pages/ReportsPage.tsx") {
      selected.add("relatorios");
    } else if (
      file.startsWith("src/components/FormNew/") ||
      file.startsWith("src/components/Formulario/") ||
      file.startsWith("src/components/ModalContainer/") ||
      file.startsWith("src/contexts/FormNew/")
    ) {
      selected.add("modal-nova-despesa");
    }
  }

  if (triggerAll) return [...ALL_SURFACES];
  return ALL_SURFACES.filter((s) => selected.has(s));
}

export function chunkSurfaces(surfaces, maxPerBatch = MAX_SURFACES_PER_BATCH) {
  const out = [];
  for (let i = 0; i < surfaces.length; i += maxPerBatch) {
    out.push(surfaces.slice(i, i + maxPerBatch));
  }
  return out;
}

function runGit(gitArgs) {
  try {
    return execFileSync("git", gitArgs, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return "";
  }
}

function getChangedFilesAndDiff(baseRef) {
  let range = "";
  if (baseRef) {
    const verify = runGit(["rev-parse", "--verify", baseRef]).trim();
    if (verify) range = `${baseRef}...HEAD`;
  }
  if (!range) {
    const previewRef = runGit(["rev-parse", "--verify", "origin/preview"]).trim();
    if (previewRef) range = "origin/preview...HEAD";
  }

  const targets = ["src/", "index.html"];
  const nameArgs = range
    ? ["diff", "--name-only", range, "--", ...targets]
    : ["diff", "--name-only", "HEAD", "--", ...targets];
  const diffArgs = range
    ? ["diff", "--stat", range, "--", ...targets]
    : ["diff", "--stat", "HEAD", "--", ...targets];
  const patchArgs = range
    ? ["diff", "-U1", "--no-color", range, "--", ...targets]
    : ["diff", "-U1", "--no-color", "HEAD", "--", ...targets];

  const changedFiles = runGit(nameArgs)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const diffStat = runGit(diffArgs).trim();
  let diffPatch = runGit(patchArgs).trim();
  if (diffPatch.length > MAX_DIFF_CHARS) {
    diffPatch = `${diffPatch.slice(0, MAX_DIFF_CHARS)}\n... [diff truncado em ${MAX_DIFF_CHARS} caracteres]`;
  }
  return { range: range || "HEAD", changedFiles, diffStat, diffPatch };
}

function buildSystemPrompt(guidelinesText, batchSurfaces, diffStat, diffPatch) {
  return [
    "Você é o **UI Finish-Gate Reviewer** (revisor rigoroso pré-release de interface web financeira).",
    "Sua tarefa é auditar visualmente os screenshots anexados do FinControl contra o guia oficial `docs/ui-guidelines.md`.",
    "",
    "Regras estritas de julgamento:",
    "1. Baseie-se APENAS em evidências visíveis nos screenshots (desktop 1440x900 e mobile 390x844, light e dark) e no diff.",
    "2. Retorne `HOLD` SOMENTE quando houver violação objetiva introduzida ou mantida no escopo alterado:",
    "   - Design Contract da superfície (First-read object ou Primary action escondido/quebrado);",
    "   - Forbidden Defaults (cores hardcoded fora de tokens, emojis decorativos, imagens externas de template, glow neon no foco, overflow horizontal ou layout quebrado);",
    "   - Quebra visual clara no Modo Escuro (`data-theme=\"dark\"`), texto ilegível/sobreposto ou contraste quebrado.",
    "3. ATENÇÃO (evite falso positivo): os **4 cards de KPI separados** em superfície neutra (`var(--bg-surface)` + borda `1px` + `IconBox` semântico) SÃO o padrão oficial aprovado do FinControl e NUNCA devem disparar `HOLD`.",
    "4. Refinamentos estéticos menores ou dívidas legadas fora do diff devem ir em `warnings`, NUNCA disparar `HOLD`.",
    "5. Sempre preencha `keep` com decisões acertadas para evitar reescritas desnecessárias.",
    "6. Responda estritamente em português (pt-BR) no JSON exigido pelo responseSchema.",
    "",
    `Superfícies neste lote: ${batchSurfaces.join(", ")}`,
    "",
    "--- RESUMO DO DIFF EM src/ e index.html ---",
    diffStat || "(sem diff em src/ — validação completa de release)",
    diffPatch ? `\n${diffPatch}` : "",
    "",
    "--- GUIA OFICIAL (docs/ui-guidelines.md) ---",
    guidelinesText,
  ].join("\n");
}

async function callGeminiMultimodal({
  apiKey,
  resolvedModel,
  parts,
  fetchImpl = globalThis.fetch,
}) {
  const url = `${API_BASE}/${encodeURIComponent(resolvedModel)}:generateContent`;
  const payload = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: AI_FINISH_GATE_SCHEMA,
    },
  };

  let lastErr = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    try {
      const res = await fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        const err = new Error(
          `Gemini HTTP ${res.status}: ${errBody.slice(0, 300)}`,
        );
        if (RETRYABLE_STATUS.has(res.status) && attempt < MAX_RETRIES - 1) {
          lastErr = err;
          await new Promise((r) => setTimeout(r, 1500 * Math.pow(2, attempt)));
          continue;
        }
        throw err;
      }

      const json = await res.json();
      const text =
        json?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("") || "";
      const parsed = JSON.parse(text);
      const usageMeta = json?.usageMetadata || {};
      return {
        data: parsed,
        rawUsage: {
          promptTokens: Number(usageMeta.promptTokenCount) || 0,
          outputTokens: Number(usageMeta.candidatesTokenCount) || 0,
          thoughtTokens: Number(usageMeta.thoughtsTokenCount) || 0,
          cachedTokens: Number(usageMeta.cachedContentTokenCount) || 0,
          totalTokens: Number(usageMeta.totalTokenCount) || 0,
        },
      };
    } catch (err) {
      lastErr = err;
      if (
        attempt < MAX_RETRIES - 1 &&
        /abort|timeout|fetch|ECONNRESET|ETIMEDOUT/i.test(String(err.message))
      ) {
        await new Promise((r) => setTimeout(r, 1500 * Math.pow(2, attempt)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr || new Error("Falha desconhecida ao chamar Gemini.");
}

export function aggregateBatchResults(batchOutputs, modelInfo) {
  const surfaces = [];
  const totals = {
    promptTokens: 0,
    outputTokens: 0,
    thoughtTokens: 0,
    cachedTokens: 0,
    totalTokens: 0,
  };

  for (const out of batchOutputs) {
    const list = Array.isArray(out?.data?.surfaces) ? out.data.surfaces : [];
    surfaces.push(...list);
    const u = out?.rawUsage || {};
    totals.promptTokens += Number(u.promptTokens) || 0;
    totals.outputTokens += Number(u.outputTokens) || 0;
    totals.thoughtTokens += Number(u.thoughtTokens) || 0;
    totals.cachedTokens += Number(u.cachedTokens) || 0;
    totals.totalTokens += Number(u.totalTokens) || 0;
  }

  const hasHold =
    surfaces.some((s) => s.decision === "HOLD") ||
    batchOutputs.some((out) => out?.data?.decision === "HOLD");

  const inputCostUSD =
    (totals.promptTokens / 1_000_000) * (modelInfo?.inputPerMillionUSD || 0);
  const outputCostUSD =
    ((totals.outputTokens + totals.thoughtTokens) / 1_000_000) *
    (modelInfo?.outputPerMillionUSD || 0);

  return {
    decision: hasHold ? "HOLD" : "PASS",
    surfaces,
    usage: {
      ...totals,
      callsCount: batchOutputs.length,
      pricing: {
        inputCostUSD,
        outputCostUSD,
        totalCostUSD: inputCostUSD + outputCostUSD,
      },
    },
  };
}

export function shouldFailExitCode({
  status,
  decision,
  enforce,
  baseRef,
  requireKey = false,
}) {
  if (status === "SKIPPED") {
    return Boolean(requireKey);
  }
  if (decision !== "HOLD") return false;
  if (enforce === "all") return true;
  if (enforce === "main") return baseRef === "main";
  return false;
}

export function formatMarkdownReport({
  status,
  decision,
  reason,
  enforce,
  baseRef,
  modelId,
  selectedSurfaces,
  imagesCount,
  surfaces = [],
  usage = null,
}) {
  const badge =
    status === "SKIPPED"
      ? "⚪ SKIPPED"
      : decision === "HOLD"
        ? "🔴 HOLD"
        : "🟢 PASS";

  const modeLabel =
    enforce === "all"
      ? "blocking (todas as branches)"
      : enforce === "main"
        ? baseRef === "main"
          ? "blocking (PR para main)"
          : "advisory (bloqueante apenas em main)"
        : "advisory (não bloqueante)";

  const lines = [
    COMMENT_MARKER,
    `## UI AI Finish Gate — ${badge}`,
    "",
    `- **Modo:** \`${modeLabel}\` (\`AI_GATE_ENFORCE=${enforce}\`)`,
    `- **Modelo:** \`${modelId}\``,
    `- **Superfícies avaliadas (${selectedSurfaces.length}):** ${
      selectedSurfaces.length
        ? selectedSurfaces.map((s) => `\`${s}\``).join(", ")
        : "_nenhuma_"
    }${imagesCount ? ` (${imagesCount} screenshots)` : ""}`,
    "",
  ];

  if (status === "SKIPPED") {
    lines.push("> [!NOTE]");
    lines.push(`> ${reason}`);
    lines.push("");
    return lines.join("\n");
  }

  for (const s of surfaces) {
    const icon = s.decision === "HOLD" ? "🔴" : "🟢";
    lines.push(`### ${icon} \`${s.surface}\` — **${s.decision}**`);
    lines.push(`- **First-read observado:** ${s.firstReadObjectObserved}`);
    lines.push(`- **Primary action observada:** ${s.primaryActionObserved}`);

    if (Array.isArray(s.evidence) && s.evidence.length) {
      lines.push("- **Evidências:**");
      for (const ev of s.evidence) {
        lines.push(`  - ${ev.issue} → _${ev.ruleViolated}_`);
      }
    }
    if (Array.isArray(s.requiredBeforePass) && s.requiredBeforePass.length) {
      lines.push("- **Obrigatório antes de PASS:**");
      for (const req of s.requiredBeforePass) {
        lines.push(`  - ${req.change} _(verificar em: ${req.verifyIn})_`);
      }
    }
    if (Array.isArray(s.warnings) && s.warnings.length) {
      lines.push("- **Warnings (não bloqueantes):**");
      for (const w of s.warnings) {
        lines.push(`  - ${w}`);
      }
    }
    if (Array.isArray(s.keep) && s.keep.length) {
      lines.push("- **Manter (decisões acertadas):**");
      for (const k of s.keep) {
        lines.push(`  - ${k}`);
      }
    }
    lines.push("");
  }

  if (usage) {
    const usd = Number(usage.pricing?.totalCostUSD || 0).toFixed(5);
    lines.push(
      `<sub>Telemetria: ${usage.callsCount} lote(s) · ${usage.promptTokens} prompt + ${usage.outputTokens + usage.thoughtTokens} output/thought = ${usage.totalTokens} tokens · custo estimado ~$${usd} USD</sub>`,
    );
    lines.push("");
  }

  return lines.join("\n");
}

function writeReports(reportDir, markdown, jsonPayload) {
  fs.mkdirSync(reportDir, { recursive: true });
  fs.writeFileSync(
    path.join(reportDir, "ai-finish-gate-report.md"),
    markdown,
    "utf8",
  );
  fs.writeFileSync(
    path.join(reportDir, "ai-finish-gate-report.json"),
    JSON.stringify(jsonPayload, null, 2),
    "utf8",
  );
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`, "utf8");
  }
}

export async function runAiFinishGate(options = {}) {
  const {
    apiKey = process.env.GEMINI_API_KEY || "",
    base = "",
    model = DEFAULT_MODEL,
    enforce = "advisory",
    baseRef = "",
    evidenceDir = DEFAULT_EVIDENCE_DIR,
    reportDir = DEFAULT_REPORT_DIR,
    requireKey = false,
    all = false,
    changedFilesOverride = null,
    fetchImpl = globalThis.fetch,
  } = options;

  const { resolvedModel, modelInfo } = validateCatalogModel(model);
  const isReleasePr = baseRef === "main";
  const gitInfo = changedFilesOverride
    ? {
        range: "override",
        changedFiles: changedFilesOverride,
        diffStat: changedFilesOverride.join("\n"),
        diffPatch: "",
      }
    : getChangedFilesAndDiff(base);

  const selectedSurfaces = selectTargetSurfaces(gitInfo.changedFiles, {
    isReleasePr,
    forceAll: all,
  });

  if (!apiKey.trim()) {
    const reason =
      "Secret `GEMINI_API_KEY` não configurada no ambiente/GitHub Actions. Cadastre-a em *Settings → Secrets and variables → Actions* para ativar a avaliação visual multimodal.";
    const md = formatMarkdownReport({
      status: "SKIPPED",
      decision: "SKIPPED",
      reason,
      enforce,
      baseRef,
      modelId: resolvedModel,
      selectedSurfaces,
      imagesCount: 0,
    });
    const payload = {
      status: "SKIPPED",
      decision: "SKIPPED",
      reason,
      model: resolvedModel,
      selectedSurfaces,
    };
    writeReports(reportDir, md, payload);
    return {
      ...payload,
      markdown: md,
      exitCode: shouldFailExitCode({
        status: "SKIPPED",
        decision: "SKIPPED",
        enforce,
        baseRef,
        requireKey,
      })
        ? 1
        : 0,
    };
  }

  if (!selectedSurfaces.length) {
    const reason =
      "Nenhuma superfície de UI em `src/` ou `index.html` foi alterada neste diff (Smart Scope).";
    const md = formatMarkdownReport({
      status: "SKIPPED",
      decision: "SKIPPED",
      reason,
      enforce,
      baseRef,
      modelId: resolvedModel,
      selectedSurfaces: [],
      imagesCount: 0,
    });
    const payload = {
      status: "SKIPPED",
      decision: "SKIPPED",
      reason,
      model: resolvedModel,
      selectedSurfaces: [],
    };
    writeReports(reportDir, md, payload);
    return { ...payload, markdown: md, exitCode: 0 };
  }

  const manifestPath = path.join(evidenceDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(
      `Manifesto de evidências não encontrado em ${manifestPath}. Execute npm run test:ui antes.`,
    );
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const guidelinesText = fs.existsSync(GUIDELINES_PATH)
    ? fs.readFileSync(GUIDELINES_PATH, "utf8")
    : "";

  const batches = chunkSurfaces(selectedSurfaces, MAX_SURFACES_PER_BATCH);
  const batchOutputs = [];
  let totalImages = 0;

  for (const batchSurfaces of batches) {
    const parts = [
      {
        text: buildSystemPrompt(
          guidelinesText,
          batchSurfaces,
          gitInfo.diffStat,
          gitInfo.diffPatch,
        ),
      },
    ];
    for (const surface of batchSurfaces) {
      const entries = manifest.filter(
        (e) => e.surface === surface && e.screenshot,
      );
      for (const entry of entries) {
        const imgPath = path.join(evidenceDir, entry.screenshot);
        if (!fs.existsSync(imgPath)) continue;
        parts.push({
          text: `Screenshot: surface="${entry.surface}" viewport="${entry.viewport}" (${entry.width}x${entry.height}) theme="${entry.theme}"`,
        });
        parts.push({
          inlineData: {
            mimeType: "image/png",
            data: fs.readFileSync(imgPath).toString("base64"),
          },
        });
        totalImages += 1;
      }
    }

    const res = await callGeminiMultimodal({
      apiKey,
      resolvedModel,
      parts,
      fetchImpl,
    });
    batchOutputs.push(res);
  }

  const aggregated = aggregateBatchResults(batchOutputs, modelInfo);
  const md = formatMarkdownReport({
    status: "COMPLETED",
    decision: aggregated.decision,
    enforce,
    baseRef,
    modelId: resolvedModel,
    selectedSurfaces,
    imagesCount: totalImages,
    surfaces: aggregated.surfaces,
    usage: aggregated.usage,
  });

  const payload = {
    status: "COMPLETED",
    decision: aggregated.decision,
    enforce,
    baseRef,
    model: resolvedModel,
    selectedSurfaces,
    imagesCount: totalImages,
    surfaces: aggregated.surfaces,
    usage: aggregated.usage,
  };
  writeReports(reportDir, md, payload);

  return {
    ...payload,
    markdown: md,
    exitCode: shouldFailExitCode({
      status: "COMPLETED",
      decision: aggregated.decision,
      enforce,
      baseRef,
    })
      ? 1
      : 0,
  };
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  const opts = parseArgs(process.argv);
  runAiFinishGate(opts)
    .then((res) => {
      console.log(
        `[ai:ui-gate] Status=${res.status} Decision=${res.decision} Exit=${res.exitCode}`,
      );
      if (res.exitCode !== 0) process.exit(res.exitCode);
    })
    .catch((err) => {
      console.error(`[ai:ui-gate] Erro fatal: ${err.message}`);
      process.exit(1);
    });
}
