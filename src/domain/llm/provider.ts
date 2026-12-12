import type { Coverage, PrMeta, RawBrief, Source } from "../types";

export interface BriefInput {
  pr: PrMeta;
  sources: Source[];
  coverage: Coverage;
}

export interface GenerateOptions {
  signal?: AbortSignal;
  /** Progress notes for the UI, e.g. "Model busy, retrying (2 of 3)". */
  onStatus?: (detail: string) => void;
}

/** Any model (or non-model) backend that turns sources into a raw brief. Swap via LLM_PROVIDER. */
export interface BriefProvider {
  /** Shown in the UI/Markdown footer, e.g. "gemini:gemini-flash-lite-latest". */
  id: string;
  generate(input: BriefInput, opts?: GenerateOptions): Promise<RawBrief>;
}
