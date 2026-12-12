import type { BriefResult, StreamEvent } from "../types";
import { parsePrUrl } from "../github/parseUrl";
import { createGitHubClient, type GitHubClient } from "../github/client";
import { collectSources } from "../github/collectSources";
import { fallbackProvider, getProvider, type BriefProvider } from "../llm";
import { verifyBrief } from "./verify";
import { BriefError, toAppError } from "../errors";

export interface GenerateDeps {
  github?: GitHubClient;
  provider?: BriefProvider;
  /** Used when the main provider fails with a temporary error. `null` disables. */
  fallback?: BriefProvider | null;
  signal?: AbortSignal;
}

/** Full pipeline: URL → GitHub sources → model → verified brief. Emits real progress stages. */
export async function generateBrief(url: string, emit: (e: StreamEvent) => void, deps: GenerateDeps = {}): Promise<void> {
  try {
    const ref = parsePrUrl(url);
    // Resolve provider first so a missing key fails fast, before any GitHub calls.
    const provider = deps.provider ?? getProvider();
    const github = deps.github ?? createGitHubClient({ token: process.env.GITHUB_TOKEN || undefined });

    const { pr, sources, coverage } = await collectSources(github, ref, (stage, status, detail) =>
      emit({ type: "stage", stage, status, detail }),
    );
    if (sources.length === 0) {
      throw new BriefError("generation_failed", "This pull request has no readable description, diff or comments to brief from.");
    }

    emit({ type: "stage", stage: "generate", status: "active" });
    const input = { pr, sources, coverage };
    let used = provider;
    let raw;
    try {
      raw = await provider.generate(input, {
        signal: deps.signal,
        onStatus: (detail) => emit({ type: "stage", stage: "generate", status: "active", detail }),
      });
      emit({ type: "stage", stage: "generate", status: "done" });
    } catch (err) {
      const fallback = deps.fallback === undefined ? fallbackProvider() : deps.fallback;
      const temporary = err instanceof BriefError && err.retryable && (err.code === "generation_failed" || err.code === "rate_limited");
      if (!fallback || !temporary || deps.signal?.aborted) throw err;
      console.warn(`[brief] ${provider.id} failed (${(err as BriefError).message}); using ${fallback.id} draft`);
      used = fallback;
      raw = await fallback.generate(input, { signal: deps.signal });
      coverage.warnings.unshift(
        `The AI model was unavailable (${(err as BriefError).message.replace(/\.$/, "")}), so this is a simpler draft built only from quotes. Retry later for the full brief.`,
      );
      emit({ type: "stage", stage: "generate", status: "partial", detail: "AI unavailable, quote-only draft" });
    }

    emit({ type: "stage", stage: "verify", status: "active" });
    const brief = verifyBrief(raw, sources);
    const result: BriefResult = {
      pr, brief, sources, coverage,
      generator: used.id,
      isSample: false,
      generatedAt: new Date().toISOString(),
    };
    emit({ type: "stage", stage: "verify", status: "done" });
    emit({ type: "result", result });
  } catch (err) {
    emit({ type: "error", error: toAppError(err) });
  }
}
