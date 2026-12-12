import { z } from "zod";
import { BriefError } from "../errors";
import { RawBriefSchema, type RawBrief } from "../types";
import type { BriefProvider, GenerateOptions } from "./provider";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

/** HTTP statuses worth retrying: overloaded (503), internal (500), gateway (502/504), timeout (408). */
const TRANSIENT = new Set([408, 500, 502, 503, 504]);

export interface GeminiOptions {
  apiKey: string;
  /** Tried in order. The first that answers wins. */
  models: string[];
  /** Attempts per model for transient errors. */
  attempts?: number;
  /** Base backoff in ms (doubles each retry, plus jitter). */
  backoffMs?: number;
  /** Per-request timeout in ms. */
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
}

function jsonSchema() {
  const s = z.toJSONSchema(RawBriefSchema) as Record<string, unknown>;
  delete s.$schema;
  return s;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function createGeminiProvider({
  apiKey,
  models,
  attempts = 3,
  backoffMs = 1000,
  timeoutMs = 45_000,
  fetchImpl = fetch,
  sleep = defaultSleep,
}: GeminiOptions): BriefProvider {
  const chain = [...new Set(models.map((m) => m.trim()).filter(Boolean))];

  async function call(model: string, prompt: string, withSchema: boolean, signal?: AbortSignal): Promise<Response> {
    const timeout = AbortSignal.timeout(timeoutMs);
    return fetchImpl(`${ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          ...(withSchema ? { responseJsonSchema: jsonSchema() } : {}),
        },
      }),
    });
  }

  async function errorDetail(res: Response): Promise<string> {
    try {
      const body = (await res.clone().json()) as GeminiResponse;
      return `${body.error?.status ?? ""} ${body.error?.message ?? ""}`.trim();
    } catch {
      return "";
    }
  }

  function parse(data: GeminiResponse): RawBrief {
    if (data.promptFeedback?.blockReason) {
      throw new BriefError("generation_failed", "The model declined to process this PR's content.", false);
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (!text) throw new BriefError("generation_failed", "The model returned an empty answer.", true);
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
    } catch {
      throw new BriefError("generation_failed", "The model's answer wasn't valid JSON.", true);
    }
    const result = RawBriefSchema.safeParse(parsed);
    if (!result.success) throw new BriefError("generation_failed", "The model's answer didn't match the brief format.", true);
    return result.data;
  }

  /** One model, with retries for transient failures. Throws BriefError; `.retryable` says whether another model may help. */
  async function tryModel(model: string, prompt: string, opts: GenerateOptions): Promise<RawBrief> {
    let withSchema = true;
    let last: BriefError = new BriefError("generation_failed", "The model service is unavailable.", true);
    for (let attempt = 1; attempt <= attempts; attempt++) {
      if (opts.signal?.aborted) throw new BriefError("generation_failed", "Cancelled.", false);
      let res: Response;
      try {
        res = await call(model, withSchema ? prompt : `${prompt}\n\nReturn JSON matching this JSON Schema:\n${JSON.stringify(jsonSchema())}`, withSchema, opts.signal);
      } catch {
        if (opts.signal?.aborted) throw new BriefError("generation_failed", "Cancelled.", false);
        last = new BriefError("generation_failed", "The model service didn't respond in time.", true);
        console.warn(`[gemini] ${model} attempt ${attempt}: network error or timeout`);
        if (attempt < attempts) await backoff(attempt, opts, model);
        continue;
      }

      if (res.ok) {
        try {
          return parse((await res.json()) as GeminiResponse);
        } catch (err) {
          // Bad JSON is usually a one-off; retry once more before moving on.
          last = err instanceof BriefError ? err : new BriefError("generation_failed", "The model's answer couldn't be read.", true);
          console.warn(`[gemini] ${model} attempt ${attempt}: ${last.message}`);
          if (!last.retryable) throw last;
          continue;
        }
      }

      const detail = await errorDetail(res);
      console.warn(`[gemini] ${model} attempt ${attempt}: HTTP ${res.status} ${detail}`);

      if (res.status === 400 && withSchema) {
        // Some models reject parts of JSON Schema; retry with the schema in the prompt instead.
        withSchema = false;
        attempt--;
        continue;
      }
      if (res.status === 401 || res.status === 403) {
        throw new BriefError("not_configured", "The Gemini API key was rejected. Check GEMINI_API_KEY in .env.local.", false);
      }
      if (res.status === 404) {
        // Unknown or retired model id: try the next model in the chain.
        throw new BriefError("generation_failed", `Model "${model}" isn't available.`, true);
      }
      if (res.status === 429) {
        // Quota is per model, so another model may still have room.
        throw new BriefError("rate_limited", "The model's free quota is used up for now.", true);
      }
      if (TRANSIENT.has(res.status)) {
        last = new BriefError("generation_failed", res.status === 503 ? "The model is overloaded right now." : `The model service had an error (${res.status}).`, true);
        if (attempt < attempts) await backoff(attempt, opts, model);
        continue;
      }
      throw new BriefError("generation_failed", `The model service returned an error (${res.status}).`, true);
    }
    throw last;
  }

  async function backoff(attempt: number, opts: GenerateOptions, model: string) {
    opts.onStatus?.(`Model busy, retrying (${attempt + 1} of ${attempts})`);
    const ms = backoffMs * 2 ** (attempt - 1) + Math.floor(Math.random() * 250);
    console.warn(`[gemini] ${model}: waiting ${ms}ms before retry`);
    await sleep(ms);
  }

  return {
    id: `gemini:${chain[0]}`,
    async generate(input, opts = {}) {
      const prompt = buildUserPrompt(input);
      let lastErr: BriefError | null = null;
      for (let i = 0; i < chain.length; i++) {
        try {
          const brief = await tryModel(chain[i], prompt, opts);
          this.id = `gemini:${chain[i]}`;
          return brief;
        } catch (err) {
          const e = err instanceof BriefError ? err : new BriefError("generation_failed", "The model call failed.", true);
          if (!e.retryable) throw e;
          lastErr = e;
          if (i < chain.length - 1) opts.onStatus?.(`Switching to ${chain[i + 1]}`);
        }
      }
      throw lastErr ?? new BriefError("generation_failed", "The model service is unavailable.", true);
    },
  };
}
