import type { BriefResult, StreamEvent } from "../types";
import { parsePrUrl } from "../github/parseUrl";
import { createGitHubClient, type GitHubClient } from "../github/client";
import { collectSources } from "../github/collectSources";
import { getProvider, type BriefProvider } from "../llm";
import { verifyBrief } from "./verify";
import { BriefError, toAppError } from "../errors";

export interface GenerateDeps {
  github?: GitHubClient;
  provider?: BriefProvider;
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
    const raw = await provider.generate({ pr, sources, coverage }, deps.signal);
    emit({ type: "stage", stage: "generate", status: "done" });

    emit({ type: "stage", stage: "verify", status: "active" });
    const brief = verifyBrief(raw, sources);
    const result: BriefResult = {
      pr, brief, sources, coverage,
      generator: provider.id,
      isSample: false,
      generatedAt: new Date().toISOString(),
    };
    emit({ type: "stage", stage: "verify", status: "done" });
    emit({ type: "result", result });
  } catch (err) {
    emit({ type: "error", error: toAppError(err) });
  }
}
