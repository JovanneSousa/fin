#!/usr/bin/env node
/**
 * Linter determinístico "Ratchet" para UI (Camada 1A — docs/ui-guidelines.md).
 * Inspeciona APENAS linhas adicionadas (+) no diff de `src/` e `index.html` para bloquear
 * regressões novas sem falhar por dívida técnica legada fora do PR.
 *
 * Uso:
 *   node scripts/check-ui-diff.mjs
 *   node scripts/check-ui-diff.mjs --base origin/preview
 *   UI_DIFF_BASE=origin/preview node scripts/check-ui-diff.mjs
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const DIFF_TARGETS = ["src/", "index.html"];

function parseArgs(argv) {
  const args = { base: process.env.UI_DIFF_BASE || "" };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === "--base" && argv[i + 1]) {
      args.base = argv[i + 1];
      i += 1;
    }
  }
  return args;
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

function resolveDiff(baseRef) {
  if (baseRef) {
    const out = runGit([
      "diff",
      "-U0",
      "--no-color",
      `${baseRef}...HEAD`,
      "--",
      ...DIFF_TARGETS,
    ]);
    if (out.trim()) return { source: `${baseRef}...HEAD`, diff: out };
  }

  const localDiff = runGit([
    "diff",
    "-U0",
    "--no-color",
    "HEAD",
    "--",
    ...DIFF_TARGETS,
  ]);
  if (localDiff.trim()) return { source: "HEAD (working tree)", diff: localDiff };

  const previewCheck = runGit(["rev-parse", "--verify", "origin/preview"]).trim();
  if (previewCheck) {
    const previewDiff = runGit([
      "diff",
      "-U0",
      "--no-color",
      "origin/preview...HEAD",
      "--",
      ...DIFF_TARGETS,
    ]);
    return { source: "origin/preview...HEAD", diff: previewDiff };
  }

  return { source: "none", diff: "" };
}

function parseUnifiedDiff(diffText) {
  const added = [];
  let currentFile = null;
  let newLine = 0;

  for (const line of diffText.split(/\r?\n/)) {
    if (line.startsWith("+++ b/")) {
      currentFile = line.slice(6).trim().replace(/\\/g, "/");
      continue;
    }
    if (line.startsWith("@@ ")) {
      const m = line.match(/\+(\d+)(?:,(\d+))?/);
      newLine = m ? Number(m[1]) : 0;
      continue;
    }
    if (!currentFile) continue;

    if (line.startsWith("+") && !line.startsWith("+++")) {
      added.push({ file: currentFile, line: newLine, text: line.slice(1) });
      newLine += 1;
    } else if (!line.startsWith("-")) {
      newLine += 1;
    }
  }

  return added;
}

function isCommentLine(text) {
  const t = text.trim();
  return (
    t.startsWith("//") ||
    t.startsWith("/*") ||
    t.startsWith("*") ||
    t.startsWith("<!--")
  );
}

function buildMobileMediaMap(filePath) {
  const abs = path.join(ROOT, filePath);
  if (!fs.existsSync(abs)) return new Map();
  const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/);
  const map = new Map();
  const stack = [];
  let pendingHeader = "";

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const inMobileMedia = stack.some((ctx) => ctx.isMobileMedia);
    map.set(i + 1, { inMobileMedia });

    for (const ch of raw) {
      if (ch === "{") {
        const hdr = pendingHeader.trim();
        const isMobileMedia = /@media[^{]*max-width\s*:/i.test(hdr);
        stack.push({ isMobileMedia });
        pendingHeader = "";
      } else if (ch === "}") {
        stack.pop();
        pendingHeader = "";
      } else if (ch === ";") {
        pendingHeader = "";
      } else {
        pendingHeader += ch;
      }
    }
  }
  return map;
}

function isStyleFile(file) {
  return (
    file.endsWith(".css") ||
    file.endsWith("styles.ts") ||
    file.endsWith("Styles.ts") ||
    file.startsWith("src/styles/")
  );
}

function isTokenDefinitionFile(file) {
  return file.startsWith("src/styles/");
}

function main() {
  const args = parseArgs(process.argv);
  const { source, diff } = resolveDiff(args.base);

  if (!diff.trim()) {
    console.log(
      `[lint:ui-diff] Nenhuma alteração em src/ ou index.html detectada (fonte: ${source}). PASS.`,
    );
    return;
  }

  const addedLines = parseUnifiedDiff(diff);
  const mobileMediaCache = new Map();
  const holds = [];
  const warns = [];
  const touchedStyleInteractive = new Set();
  const touchedStyleNumeric = new Set();

  for (const item of addedLines) {
    const { file, line, text } = item;
    const trimmed = text.trim();
    if (!trimmed || isCommentLine(trimmed)) continue;

    // ── Regras transversais (todos os arquivos de UI) ──
    if (/colorlib\.com/i.test(trimmed)) {
      holds.push({
        file,
        line,
        rule: "no-external-template-asset",
        message:
          "Proibido asset externo de template (colorlib.com); use ativo local próprio (docs/ui-guidelines.md §0).",
      });
    }

    if (
      !text.includes("ui-allow-emoji") &&
      /\p{Extended_Pictographic}/u.test(trimmed)
    ) {
      holds.push({
        file,
        line,
        rule: "no-decorative-emoji",
        message:
          "Proibido emoji decorativo em UI; use FontAwesome ou SVG linear (docs/ui-guidelines.md §0).",
      });
    }

    // ── Regras de CSS / Styled Components ──
    if (isStyleFile(file)) {
      if (/^@import\b/i.test(trimmed)) {
        holds.push({
          file,
          line,
          rule: "no-css-import",
          message:
            "Proibido @import em estilos; carregue fontes no index.html (docs/ui-guidelines.md §3).",
        });
      }

      if (/font-weight\s*:\s*900\b/i.test(trimmed)) {
        holds.push({
          file,
          line,
          rule: "no-font-weight-900",
          message:
            "Proibido font-weight: 900; use pesos 400–700 (docs/ui-guidelines.md §3).",
        });
      }

      if (
        /#000(?:000)?\b/i.test(trimmed) &&
        !text.includes("ui-allow-color")
      ) {
        holds.push({
          file,
          line,
          rule: "no-pure-black",
          message:
            "Proibido preto puro (#000/#000000); use var(--text-primary) ou theme.tokens.text.primary.",
        });
      }

      if (
        /box-shadow\s*:\s*0\s+0\s+(?:1\d|2\d)px\b/i.test(trimmed) &&
        !trimmed.includes("var(--")
      ) {
        holds.push({
          file,
          line,
          rule: "no-neon-focus-glow",
          message:
            "Proibido glow neon no foco/sombra; use 0 0 0 3px var(--focus-ring) ou var(--shadow-*).",
        });
      }

      if (!isTokenDefinitionFile(file) && !text.includes("ui-allow-color")) {
        const hexMatch = trimmed.match(/#[0-9a-fA-F]{3,8}\b/);
        if (hexMatch) {
          holds.push({
            file,
            line,
            rule: "no-hardcoded-hex",
            message: `Cor literal "${hexMatch[0]}" fora de src/styles/; use var(--*) ou theme.tokens.*.`,
          });
        }
        const colorFnMatch = trimmed.match(/\b(?:rgba?|hsla?)\s*\(/i);
        if (colorFnMatch && !trimmed.includes("hexToRgb")) {
          holds.push({
            file,
            line,
            rule: "no-hardcoded-color-fn",
            message: `Função de cor literal "${colorFnMatch[0]}...)" fora de src/styles/; use Design Tokens.`,
          });
        }
      }

      if (!mobileMediaCache.has(file)) {
        mobileMediaCache.set(file, buildMobileMediaMap(file));
      }
      const ctx = mobileMediaCache.get(file).get(line) || {
        inMobileMedia: false,
      };
      if (ctx.inMobileMedia) {
        const minW = trimmed.match(/min-width\s*:\s*(\d+)px/i);
        if (minW && Number(minW[1]) >= 500) {
          holds.push({
            file,
            line,
            rule: "no-mobile-fixed-min-width",
            message: `Proibido min-width: ${minW[1]}px dentro de @media max-width (causa overflow horizontal no mobile).`,
          });
        }
      }

      if (
        !isTokenDefinitionFile(file) &&
        /(?:button|input|select|textarea|&:focus)/i.test(trimmed)
      ) {
        touchedStyleInteractive.add(file);
      }

      if (
        !isTokenDefinitionFile(file) &&
        /\.(?:valor|value|receita|despesa|saldo|preco|amount)\b/i.test(trimmed)
      ) {
        touchedStyleNumeric.add(file);
      }
    }

    // ── Regras de TSX / JSX ──
    if (file.endsWith(".tsx")) {
      if (
        !text.includes("ui-allow-color") &&
        /(?:color|background|backgroundColor|fill|stroke)\s*[:=]\s*["']#[0-9a-fA-F]{3,8}["']/i.test(
          trimmed,
        )
      ) {
        holds.push({
          file,
          line,
          rule: "no-hardcoded-hex",
          message:
            "Cor hexadecimal literal em JSX; use Design Tokens (theme.tokens.* / var(--*)).",
        });
      }

      if (
        !text.includes("ui-allow-click-container") &&
        /<(?:div|span|p|li)\b[^>]*\bonClick\s*=/i.test(trimmed) &&
        !/\brole\s*=/.test(trimmed) &&
        !/stopPropagation\s*\(/.test(trimmed)
      ) {
        holds.push({
          file,
          line,
          rule: "no-non-semantic-click",
          message:
            "Proibido novo <div/span/p/li onClick> sem semântica; use <button type=\"button\"> acessível por teclado.",
        });
      }

      if (
        /<a\b[^>]*\bonClick\s*=/i.test(trimmed) &&
        !/\bhref\s*=/.test(trimmed)
      ) {
        holds.push({
          file,
          line,
          rule: "no-anchor-without-href",
          message:
            "Proibido <a onClick> sem href; use <button type=\"button\"> para ações em tela.",
        });
      }

      if (/\bstyle\s*=\s*\{\{/.test(trimmed)) {
        warns.push({
          file,
          rule: "avoid-inline-style",
          message: `Linha ${line}: evite style={{ ... }} inline fora de integrações de gráfico (Recharts).`,
        });
      }
    }
  }

  // Avisos (WARN) de acessibilidade e tabular-nums em arquivos de estilo tocados
  for (const styleFile of touchedStyleInteractive) {
    const abs = path.join(ROOT, styleFile);
    if (!fs.existsSync(abs)) continue;
    const full = fs.readFileSync(abs, "utf8");
    if (!full.includes(":focus-visible")) {
      warns.push({
        file: styleFile,
        rule: "prefer-focus-visible",
        message:
          "Arquivo de estilo alterado com controles interativos ainda não declara :focus-visible.",
      });
    }
  }

  for (const styleFile of touchedStyleNumeric) {
    const abs = path.join(ROOT, styleFile);
    if (!fs.existsSync(abs)) continue;
    const full = fs.readFileSync(abs, "utf8");
    if (!full.includes("tabular-nums")) {
      warns.push({
        file: styleFile,
        rule: "prefer-tabular-nums",
        message:
          "Arquivo de estilo com classes numéricas/monetárias ainda não declara font-variant-numeric: tabular-nums.",
      });
    }
  }

  console.log(
    `[lint:ui-diff] Fonte: ${source} | Linhas analisadas em src/ e index.html: ${addedLines.length}`,
  );
  if (warns.length) {
    console.log(`\nWARN (${warns.length}):`);
    for (const w of warns) {
      console.log(`  - [WARN:${w.rule}] ${w.file}: ${w.message}`);
    }
  }

  if (holds.length) {
    console.error(`\nHOLD (${holds.length} violação(ões) bloqueante(s)):`);
    for (const h of holds) {
      console.error(`  - [HOLD:${h.rule}] ${h.file}:${h.line} — ${h.message}`);
    }
  } else {
    console.log(
      "\n[lint:ui-diff] PASS — Nenhuma violação bloqueante (HOLD) no diff.",
    );
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    const md = [
      "### UI Diff Ratchet (`lint:ui-diff`)",
      `- **Fonte:** \`${source}\` (${addedLines.length} linhas adicionadas em \`src/\` e \`index.html\`)`,
      `- **Veredito:** ${holds.length ? `**HOLD** (${holds.length} violação(ões))` : "**PASS**"}`,
      ...holds.map(
        (h) => `- ❌ \`${h.file}:${h.line}\` (\`${h.rule}\`): ${h.message}`,
      ),
      ...warns.map((w) => `- ⚠️ \`${w.file}\` (\`${w.rule}\`): ${w.message}`),
      "",
    ].join("\n");
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md, "utf8");
  }

  if (holds.length) {
    process.exit(1);
  }
}

main();
