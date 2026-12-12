export const ALL_SURFACES: string[];
export const MAX_SURFACES_PER_BATCH: number;
export const COMMENT_MARKER: string;
export const DEFAULT_MODEL: string;

export interface ModelInfo {
  id: string;
  inputPerMillionUSD: number;
  outputPerMillionUSD: number;
}

export function validateCatalogModel(modelId?: string): {
  resolvedModel: string;
  modelInfo: ModelInfo;
};

export function selectTargetSurfaces(
  changedFiles: string[],
  options?: { isReleasePr?: boolean; forceAll?: boolean },
): string[];

export function chunkSurfaces(
  surfaces: string[],
  maxPerBatch?: number,
): string[][];

export function aggregateBatchResults(
  batchOutputs: Array<{
    data?: { decision?: string; surfaces?: Array<Record<string, unknown>> };
    rawUsage?: {
      promptTokens?: number;
      outputTokens?: number;
      thoughtTokens?: number;
      cachedTokens?: number;
      totalTokens?: number;
    };
  }>,
  modelInfo: ModelInfo,
): {
  decision: "PASS" | "HOLD";
  surfaces: Array<Record<string, unknown>>;
  usage: {
    promptTokens: number;
    outputTokens: number;
    thoughtTokens: number;
    cachedTokens: number;
    totalTokens: number;
    callsCount: number;
    pricing: {
      inputCostUSD: number;
      outputCostUSD: number;
      totalCostUSD: number;
    };
  };
};

export function shouldFailExitCode(params: {
  status: string;
  decision: string;
  enforce: string;
  baseRef: string;
  requireKey?: boolean;
}): boolean;

export function formatMarkdownReport(params: {
  status: string;
  decision: string;
  reason?: string;
  enforce: string;
  baseRef: string;
  modelId: string;
  selectedSurfaces: string[];
  imagesCount: number;
  surfaces?: Array<Record<string, unknown>>;
  usage?: Record<string, unknown> | null;
}): string;

export function runAiFinishGate(options?: {
  apiKey?: string;
  base?: string;
  model?: string;
  enforce?: string;
  baseRef?: string;
  evidenceDir?: string;
  reportDir?: string;
  requireKey?: boolean;
  all?: boolean;
  changedFilesOverride?: string[] | null;
  fetchImpl?: typeof globalThis.fetch;
}): Promise<{
  status: string;
  decision: string;
  markdown: string;
  exitCode: number;
  selectedSurfaces: string[];
}>;
