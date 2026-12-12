import { BriefError } from "../errors";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";

export interface GitHubClientOptions {
  token?: string;
  fetchImpl?: typeof fetch;
  /** How long successful responses are reused, in ms. Retries and repeat briefs then cost no API calls. */
  cacheTtlMs?: number;
}

export interface RateInfo {
  limit?: number;
  remaining?: number;
  /** Epoch seconds. */
  reset?: number;
}

/* Process-wide cache shared by all clients (keyed by token presence + URL). Fine for one server; no database needed. */
const cache = new Map<string, { at: number; value: unknown }>();
const MAX_CACHE = 500;

function remember(key: string, value: unknown) {
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value!);
  cache.set(key, { at: Date.now(), value });
}

/** Test helper. */
export function clearGitHubCache() {
  cache.clear();
}

/** Minimal read-only GitHub client. Never writes. */
export function createGitHubClient({ token, fetchImpl = fetch, cacheTtlMs = 10 * 60_000 }: GitHubClientOptions = {}) {
  const rate: RateInfo = {};

  function cached<T>(key: string): T | undefined {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < cacheTtlMs) return hit.value as T;
    return undefined;
  }

  function rateLimitError(res: Response): BriefError {
    const reset = Number(res.headers.get("x-ratelimit-reset")) || undefined;
    const retryAfter = Number(res.headers.get("retry-after")) || undefined;
    const resetAt = reset ? new Date(reset * 1000) : retryAfter ? new Date(Date.now() + retryAfter * 1000) : undefined;
    const hint = token
      ? "Your GitHub token's hourly limit is used up."
      : "GitHub allows 60 requests an hour without a token, and that's used up. Add a GITHUB_TOKEN to .env.local to raise it to 5,000 an hour.";
    const err = new BriefError("rate_limited", hint, true);
    err.resetAt = resetAt?.toISOString();
    return err;
  }

  /** REST API call (counts against the rate limit unless served from cache). */
  async function get<T>(path: string, { allow404 = false } = {}): Promise<T | null> {
    const key = `${token ? "auth" : "anon"}:${path}`;
    const hit = cached<T | null>(key);
    if (hit !== undefined) return hit;

    let res: Response;
    try {
      res = await fetchImpl(`${API}${path}`, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "pr-brief",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });
    } catch {
      throw new BriefError("network", "Couldn't reach GitHub. Check your connection and try again.", true);
    }
    const lim = res.headers.get("x-ratelimit-limit");
    if (lim) {
      rate.limit = Number(lim);
      rate.remaining = Number(res.headers.get("x-ratelimit-remaining"));
      rate.reset = Number(res.headers.get("x-ratelimit-reset"));
    }

    if (res.ok) {
      const value = (await res.json()) as T;
      remember(key, value);
      return value;
    }
    if (res.status === 401) {
      throw new BriefError("not_configured", "GitHub rejected the GITHUB_TOKEN in .env.local. Check it hasn't expired, or remove it.");
    }
    if (res.status === 404) {
      if (allow404) {
        remember(key, null);
        return null;
      }
      throw new BriefError("unavailable", "This pull request is private or unavailable. Check the link, or try a public PR.");
    }
    if (res.status === 403 || res.status === 429) {
      if (res.status === 429 || res.headers.get("x-ratelimit-remaining") === "0" || res.headers.get("retry-after")) {
        throw rateLimitError(res);
      }
      if (allow404) return null;
      throw new BriefError("unavailable", "This pull request is private or unavailable.");
    }
    if (res.status === 451 || res.status === 410) {
      throw new BriefError("unavailable", "This pull request is private or unavailable.");
    }
    throw new BriefError("network", `GitHub returned an error (${res.status}). Try again in a moment.`, true);
  }

  /**
   * Raw file from a public repo via raw.githubusercontent.com. This does NOT count
   * against the REST API rate limit. Returns null when the file doesn't exist.
   */
  async function raw(owner: string, repo: string, ref: string, path: string): Promise<string | null> {
    const url = `${RAW}/${owner}/${repo}/${encodeURIComponent(ref)}/${path.split("/").map(encodeURIComponent).join("/")}`;
    const key = `raw:${url}`;
    const hit = cached<string | null>(key);
    if (hit !== undefined) return hit;
    let res: Response;
    try {
      res = await fetchImpl(url, { headers: { "User-Agent": "pr-brief" }, cache: "no-store" });
    } catch {
      return null; // docs are optional; a network blip shouldn't fail the brief
    }
    if (!res.ok) {
      if (res.status === 404) remember(key, null);
      return null;
    }
    const text = await res.text();
    remember(key, text);
    return text;
  }

  return { get, raw, rate, authenticated: !!token };
}

export type GitHubClient = ReturnType<typeof createGitHubClient>;
