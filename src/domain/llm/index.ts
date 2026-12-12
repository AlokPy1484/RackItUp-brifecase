import { BriefError } from "../errors";
import type { BriefProvider } from "./provider";
import { createGeminiProvider } from "./gemini";
import { extractiveProvider } from "./extractive";

const DEFAULT_MODEL = "gemini-flash-lite-latest";
const DEFAULT_FALLBACKS = "gemini-flash-latest";

/** Picks the provider from env. Server-only: keys never reach the browser. */
export function getProvider(env: NodeJS.ProcessEnv = process.env): BriefProvider {
  const kind = (env.LLM_PROVIDER ?? "gemini").toLowerCase();
  if (kind === "extractive") return extractiveProvider;
  if (kind === "gemini") {
    if (!env.GEMINI_API_KEY) {
      throw new BriefError("not_configured", "Live briefs aren't set up on this server yet (no model API key). Try the example instead.");
    }
    const fallbacks = (env.GEMINI_FALLBACK_MODELS ?? DEFAULT_FALLBACKS).split(",");
    return createGeminiProvider({ apiKey: env.GEMINI_API_KEY, models: [env.GEMINI_MODEL || DEFAULT_MODEL, ...fallbacks] });
  }
  throw new BriefError("not_configured", `Unknown LLM_PROVIDER "${kind}".`);
}

/** When the AI is down, fall back to a quote-only draft instead of failing (set AI_FALLBACK=off to disable). */
export function fallbackProvider(env: NodeJS.ProcessEnv = process.env): BriefProvider | null {
  return (env.AI_FALLBACK ?? "extractive").toLowerCase() === "off" ? null : extractiveProvider;
}

export type { BriefProvider, BriefInput, GenerateOptions } from "./provider";
