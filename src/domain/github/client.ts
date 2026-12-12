import { BriefError } from "../errors";

const API = "https://api.github.com";

export interface GitHubClientOptions {
  token?: string;
  fetchImpl?: typeof fetch;
}

/** Minimal read-only GitHub REST client. Never writes. */
export function createGitHubClient({ token, fetchImpl = fetch }: GitHubClientOptions = {}) {
  async function get<T>(path: string, { allow404 = false } = {}): Promise<T | null> {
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
    if (res.ok) return (await res.json()) as T;
    if (res.status === 404) {
      if (allow404) return null;
      throw new BriefError(
        "unavailable",
        "This pull request is private or unavailable. Check the link, or try a public PR.",
      );
    }
    if (res.status === 403 || res.status === 429) {
      const remaining = res.headers.get("x-ratelimit-remaining");
      if (res.status === 429 || remaining === "0") {
        throw new BriefError("rate_limited", "GitHub's rate limit was reached. Wait a minute and retry.", true);
      }
      if (allow404) return null;
      throw new BriefError("unavailable", "This pull request is private or unavailable.");
    }
    if (res.status === 451 || res.status === 410) {
      throw new BriefError("unavailable", "This pull request is private or unavailable.");
    }
    throw new BriefError("network", `GitHub returned an error (${res.status}). Try again in a moment.`, true);
  }
  return { get };
}

export type GitHubClient = ReturnType<typeof createGitHubClient>;
