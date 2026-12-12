import { z } from "zod";
import { BriefError } from "../errors";
import { RawBriefSchema } from "../types";
import type { BriefProvider } from "./provider";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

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

export function createGeminiProvider(apiKey: string, model: string, fetchImpl: typeof fetch = fetch): BriefProvider {
  async function call(prompt: string, withSchema: boolean, signal?: AbortSignal): Promise<Response> {
    return fetchImpl(`${ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          ...(withSchema
            ? { responseJsonSchema: jsonSchema() }
            : {}),
        },
      }),
    });
  }

  return {
    id: `gemini:${model}`,
    async generate(input, signal) {
      const prompt = buildUserPrompt(input);
      let res: Response;
      try {
        res = await call(prompt, true, signal);
        // Some models reject parts of JSON Schema; fall back to prompt + validation.
        if (res.status === 400) {
          const fallbackPrompt = `${prompt}\n\nReturn JSON matching this JSON Schema:\n${JSON.stringify(jsonSchema())}`;
          res = await call(fallbackPrompt, false, signal);
        }
      } catch {
        throw new BriefError("generation_failed", "Couldn't reach the model service. Try again.", true);
      }
      if (res.status === 429) throw new BriefError("rate_limited", "The model's free quota is used up for now. Wait a minute and retry.", true);
      if (res.status === 401 || res.status === 403) throw new BriefError("not_configured", "The model API key was rejected. Check GEMINI_API_KEY.");
      if (!res.ok) throw new BriefError("generation_failed", `The model service returned an error (${res.status}). Try again.`, true);

      const data = (await res.json()) as GeminiResponse;
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      if (!text) throw new BriefError("generation_failed", "The model returned an empty answer. Try again.", true);
      let parsed: unknown;
      try {
        parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
      } catch {
        throw new BriefError("generation_failed", "The model's answer wasn't valid JSON. Try again.", true);
      }
      const result = RawBriefSchema.safeParse(parsed);
      if (!result.success) throw new BriefError("generation_failed", "The model's answer didn't match the brief format. Try again.", true);
      return result.data;
    },
  };
}
