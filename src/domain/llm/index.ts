import { BriefError } from "../errors";
import type { BriefProvider } from "./provider";
import { createGeminiProvider } from "./gemini";
import { extractiveProvider } from "./extractive";

/** Picks the provider from env. Server-only: keys never reach the browser. */
export function getProvider(env: NodeJS.ProcessEnv = process.env): BriefProvider {
  const kind = (env.LLM_PROVIDER ?? "gemini").toLowerCase();
  if (kind === "extractive") return extractiveProvider;
  if (kind === "gemini") {
    if (!env.GEMINI_API_KEY) {
      throw new BriefError("not_configured", "Live briefs aren't set up on this server yet (no model API key). Try the example instead.");
    }
    return createGeminiProvider(env.GEMINI_API_KEY, env.GEMINI_MODEL || "gemini-flash-lite-latest");
  }
  throw new BriefError("not_configured", `Unknown LLM_PROVIDER "${kind}".`);
}

export type { BriefProvider, BriefInput } from "./provider";
