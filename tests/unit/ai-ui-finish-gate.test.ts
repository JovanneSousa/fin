import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  ALL_SURFACES,
  COMMENT_MARKER,
  aggregateBatchResults,
  chunkSurfaces,
  formatMarkdownReport,
  runAiFinishGate,
  selectTargetSurfaces,
  shouldFailExitCode,
  validateCatalogModel,
} from "../../scripts/ai-ui-finish-gate.mjs";

describe("ai-ui-finish-gate", () => {
  describe("validateCatalogModel", () => {
    it("aceita modelos e aliases oficiais do catálogo", () => {
      expect(validateCatalogModel("gemini-2.5-flash").resolvedModel).toBe(
        "gemini-2.5-flash",
      );
      expect(validateCatalogModel("flash").resolvedModel).toBe(
        "gemini-2.5-flash",
      );
      expect(validateCatalogModel("pro").resolvedModel).toBe("gemini-2.5-pro");
    });

    it("rejeita modelo fora do catálogo oficial", () => {
      expect(() => validateCatalogModel("gpt-4o")).toThrow(/MODEL_CATALOG/);
    });
  });

  describe("selectTargetSurfaces (Smart Scope)", () => {
    it("seleciona apenas superfícies afetadas por componentes específicos", () => {
      expect(selectTargetSurfaces(["src/components/Auth/FormLogin.tsx"])).toEqual(
        ["auth-login"],
      );
      expect(
        selectTargetSurfaces(["src/components/CardCategories/styles.ts"]),
      ).toEqual(["dashboard", "transacoes"]);
      expect(
        selectTargetSurfaces(["src/components/Tabela/CategoriaTabela.tsx"]),
      ).toEqual(["transacoes", "categorias"]);
      expect(
        selectTargetSurfaces(["src/components/FormNew/FormDespesa.tsx"]),
      ).toEqual(["modal-nova-despesa"]);
    });

    it("seleciona todas as 6 superfícies em alterações globais ou PR para main", () => {
      expect(selectTargetSurfaces(["src/styles/tokens.ts"])).toEqual(
        ALL_SURFACES,
      );
      expect(selectTargetSurfaces(["src/components/Header/index.tsx"])).toEqual(
        ALL_SURFACES,
      );
      expect(
        selectTargetSurfaces(["README.md"], { isReleasePr: true }),
      ).toEqual(ALL_SURFACES);
    });

    it("retorna lista vazia quando apenas docs/testes fora de src/ mudam", () => {
      expect(selectTargetSurfaces(["docs/ui-guidelines.md", "README.md"])).toEqual(
        [],
      );
    });
  });

  describe("chunkSurfaces & shouldFailExitCode", () => {
    it("fatiamento em lotes de no máximo 3 superfícies", () => {
      const batches = chunkSurfaces(ALL_SURFACES, 3);
      expect(batches).toHaveLength(2);
      expect(batches[0]).toHaveLength(3);
      expect(batches[1]).toHaveLength(3);
    });

    it("respeita política advisory / main / all", () => {
      expect(
        shouldFailExitCode({
          status: "COMPLETED",
          decision: "HOLD",
          enforce: "advisory",
          baseRef: "main",
        }),
      ).toBe(false);
      expect(
        shouldFailExitCode({
          status: "COMPLETED",
          decision: "HOLD",
          enforce: "main",
          baseRef: "preview",
        }),
      ).toBe(false);
      expect(
        shouldFailExitCode({
          status: "COMPLETED",
          decision: "HOLD",
          enforce: "main",
          baseRef: "main",
        }),
      ).toBe(true);
      expect(
        shouldFailExitCode({
          status: "COMPLETED",
          decision: "HOLD",
          enforce: "all",
          baseRef: "preview",
        }),
      ).toBe(true);
      expect(
        shouldFailExitCode({
          status: "SKIPPED",
          decision: "SKIPPED",
          enforce: "all",
          baseRef: "main",
          requireKey: false,
        }),
      ).toBe(false);
    });
  });

  describe("aggregateBatchResults & formatMarkdownReport", () => {
    it("propaga HOLD se qualquer superfície ou lote retornar HOLD", () => {
      const { modelInfo } = validateCatalogModel("gemini-2.5-flash");
      const agg = aggregateBatchResults(
        [
          {
            data: {
              decision: "HOLD",
              surfaces: [
                { surface: "dashboard", decision: "PASS" },
                { surface: "transacoes", decision: "HOLD" },
              ],
            },
            rawUsage: {
              promptTokens: 1000,
              outputTokens: 200,
              thoughtTokens: 50,
              totalTokens: 1250,
            },
          },
        ],
        modelInfo,
      );

      expect(agg.decision).toBe("HOLD");
      expect(agg.usage.totalTokens).toBe(1250);
      expect(agg.usage.pricing.totalCostUSD).toBeGreaterThan(0);

      const md = formatMarkdownReport({
        status: "COMPLETED",
        decision: agg.decision,
        enforce: "advisory",
        baseRef: "preview",
        modelId: "gemini-2.5-flash",
        selectedSurfaces: ["dashboard", "transacoes"],
        imagesCount: 8,
        surfaces: agg.surfaces,
        usage: agg.usage,
      });
      expect(md).toContain(COMMENT_MARKER);
      expect(md).toContain("🔴 HOLD");
    });
  });

  describe("runAiFinishGate", () => {
    it("retorna SKIPPED (exitCode 0) quando GEMINI_API_KEY não está definida", async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fin-ai-gate-"));
      try {
        const res = await runAiFinishGate({
          apiKey: "",
          reportDir: tmpDir,
          changedFilesOverride: ["src/pages/MainPage.tsx"],
        });

        expect(res.status).toBe("SKIPPED");
        expect(res.exitCode).toBe(0);
        expect(res.markdown).toContain(COMMENT_MARKER);
        expect(
          fs.existsSync(path.join(tmpDir, "ai-finish-gate-report.md")),
        ).toBe(true);
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });

    it("executa chamada multimodal mockada e grava relatório PASS", async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fin-ai-gate-ok-"));
      const evidenceDir = path.join(tmpDir, "evidence");
      fs.mkdirSync(evidenceDir, { recursive: true });
      fs.writeFileSync(
        path.join(evidenceDir, "dashboard-desktop-light.png"),
        Buffer.from("png-bytes"),
      );
      fs.writeFileSync(
        path.join(evidenceDir, "manifest.json"),
        JSON.stringify([
          {
            surface: "dashboard",
            viewport: "desktop",
            width: 1440,
            height: 900,
            theme: "light",
            screenshot: "dashboard-desktop-light.png",
          },
        ]),
      );

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      decision: "PASS",
                      surfaces: [
                        {
                          surface: "dashboard",
                          decision: "PASS",
                          firstReadObjectObserved: "4 cards de KPI no topo",
                          primaryActionObserved: "Botão + Novo",
                          evidence: [],
                          requiredBeforePass: [],
                          warnings: [],
                          keep: ["Hierarquia clara dos 4 cards de KPI"],
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
          usageMetadata: {
            promptTokenCount: 500,
            candidatesTokenCount: 120,
            totalTokenCount: 620,
          },
        }),
      });

      try {
        const res = await runAiFinishGate({
          apiKey: "fake-key-test",
          evidenceDir,
          reportDir: tmpDir,
          changedFilesOverride: ["src/pages/MainPage.tsx"],
          fetchImpl: mockFetch as unknown as typeof globalThis.fetch,
        });

        expect(mockFetch).toHaveBeenCalledTimes(1);
        expect(res.status).toBe("COMPLETED");
        expect(res.decision).toBe("PASS");
        expect(res.exitCode).toBe(0);
        expect(res.markdown).toContain("🟢 PASS");
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });
  });
});
