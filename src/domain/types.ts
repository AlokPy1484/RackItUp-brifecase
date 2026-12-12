import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Sources: the exact material we fetched and gave to the model.       */
/* ------------------------------------------------------------------ */

export const SOURCE_TYPES = [
  "pr_description",
  "diff",
  "conversation_comment",
  "review_summary",
  "inline_review_comment",
  "readme",
  "contributing",
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export interface Source {
  /** Stable short id the model cites, e.g. "S3". */
  id: string;
  type: SourceType;
  /** Human label, e.g. "src/Button.tsx" or "Review by @ana". */
  title: string;
  /** Exact text we fetched (possibly cut to a length budget). Never regenerated. */
  excerpt: string;
  /** True when `excerpt` is shorter than the original. */
  truncated: boolean;
  /** Link to the original on GitHub. `null` for sample sources (no fake links). */
  url: string | null;
  author?: string;
  /** For diff/inline comments. */
  path?: string;
}

export interface CoverageItem {
  label: string;
  status: "processed" | "partial" | "missing" | "not_found";
  detail?: string;
}

export interface Coverage {
  items: CoverageItem[];
  /** Short user-facing warnings, e.g. "Only the first 30 changed files were read." */
  warnings: string[];
}

export interface PrMeta {
  owner: string;
  repo: string;
  number: number;
  title: string;
  url: string | null;
  author: string;
  state: "open" | "closed" | "merged";
  baseRef?: string;
  headRef?: string;
}

/* ------------------------------------------------------------------ */
/* Brief: what the model produces (validated + post-processed).       */
/* ------------------------------------------------------------------ */

export const CitationSchema = z.object({
  sourceId: z.string().describe("Id of a supplied source, e.g. S3"),
  quote: z
    .string()
    .optional()
    .describe("Short verbatim span copied exactly from that source (optional)"),
});
export type RawCitation = z.infer<typeof CitationSchema>;

const cites = z.array(CitationSchema).describe("Sources that support this item");

export const RawBriefSchema = z.object({
  change: z.object({
    problem: z.object({ text: z.string(), citations: cites }),
    behaviorChanges: z.array(z.object({ text: z.string(), citations: cites })),
    feedback: z.array(
      z.object({
        text: z.string(),
        status: z.enum(["open", "resolved", "unknown"]),
        citations: cites,
      }),
    ),
  }),
  prerequisites: z.array(
    z.object({
      topic: z.string(),
      level: z.enum(["must", "helpful"]),
      reason: z.string(),
      citations: cites,
    }),
  ),
  repoPatterns: z.object({
    items: z.array(
      z.object({
        name: z.string(),
        kind: z.enum(["component", "helper", "test", "config", "other"]),
        path: z.string().optional(),
        note: z.string(),
        citations: cites,
      }),
    ),
    firstFile: z
      .object({ path: z.string(), reason: z.string(), citations: cites })
      .optional(),
  }),
  teamProcess: z.object({
    rules: z.array(z.object({ text: z.string(), citations: cites })),
    prSpecificRequests: z.array(z.object({ text: z.string(), citations: cites })),
  }),
  start: z.object({
    readingOrder: z.array(z.object({ label: z.string(), why: z.string(), citations: cites })),
    nextAction: z.object({
      kind: z.enum(["reproduce", "inspect_test", "review_path"]),
      text: z.string(),
      citations: cites,
    }),
  }),
});
export type RawBrief = z.infer<typeof RawBriefSchema>;

/** Citation after server-side verification. */
export interface Citation {
  sourceId: string;
  /** Present only when the quote was found verbatim in the source excerpt. */
  quote?: string;
}

export interface Supported {
  citations: Citation[];
  /** True when no valid citation backs this item. UI labels it. */
  unsupported: boolean;
}

export interface Brief {
  change: {
    problem: { text: string } & Supported;
    behaviorChanges: ({ text: string } & Supported)[];
    feedback: ({ text: string; status: "open" | "resolved" | "unknown" } & Supported)[];
  };
  prerequisites: ({ topic: string; level: "must" | "helpful"; reason: string } & Supported)[];
  repoPatterns: {
    items: ({ name: string; kind: string; path?: string; note: string } & Supported)[];
    firstFile?: { path: string; reason: string } & Supported;
  };
  teamProcess: {
    rules: ({ text: string; verified: boolean } & Supported)[];
    prSpecificRequests: ({ text: string } & Supported)[];
    /** False when no README/CONTRIBUTING was read. */
    docsRead: boolean;
  };
  start: {
    readingOrder: ({ label: string; why: string } & Supported)[];
    nextAction: { kind: "reproduce" | "inspect_test" | "review_path"; text: string } & Supported;
  };
}

export interface BriefResult {
  pr: PrMeta;
  brief: Brief;
  sources: Source[];
  coverage: Coverage;
  /** "sample" | "gemini:<model>" | "extractive" */
  generator: string;
  isSample: boolean;
  generatedAt: string;
}

/* ------------------------------------------------------------------ */
/* Streaming protocol between /api/brief and the client.               */
/* ------------------------------------------------------------------ */

export const STAGES = [
  { id: "pr", label: "Reading the pull request" },
  { id: "files", label: "Reading changed files" },
  { id: "discussion", label: "Reading comments and reviews" },
  { id: "docs", label: "Reading README and CONTRIBUTING" },
  { id: "generate", label: "Writing the brief" },
  { id: "verify", label: "Checking citations" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export type ErrorCode =
  | "invalid_url"
  | "unsupported_url"
  | "unavailable"
  | "rate_limited"
  | "generation_failed"
  | "not_configured"
  | "network";

export interface AppError {
  code: ErrorCode;
  message: string;
  /** Can a retry with the same URL plausibly succeed? */
  retryable: boolean;
  /** For rate limits: when the limit resets (ISO time). */
  resetAt?: string;
}

export type StreamEvent =
  | { type: "stage"; stage: StageId; status: "active" | "done" | "partial"; detail?: string }
  | { type: "result"; result: BriefResult }
  | { type: "error"; error: AppError };
