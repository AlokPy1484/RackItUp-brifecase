import { BriefError } from "../errors";

export interface PrRef {
  owner: string;
  repo: string;
  number: number;
}

const NAME = /^[A-Za-z0-9_.-]+$/;

/**
 * Accepts public GitHub PR URLs like
 *   https://github.com/owner/repo/pull/123
 *   github.com/owner/repo/pull/123/files
 * Rejects issues, other hosts, and anything else with a clear message.
 */
export function parsePrUrl(input: string): PrRef {
  const raw = input.trim();
  if (!raw) throw new BriefError("invalid_url", "Paste a GitHub pull request link to get started.");

  let url: URL;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new BriefError("invalid_url", "That doesn't look like a link. Try something like https://github.com/owner/repo/pull/123.");
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host !== "github.com") {
    throw new BriefError("unsupported_url", "Only public GitHub pull requests are supported right now.");
  }

  const parts = url.pathname.split("/").filter(Boolean);
  const [owner, repo, kind, num] = parts;
  if (kind === "issues") {
    throw new BriefError("unsupported_url", "That's a GitHub issue. Only pull requests are supported in this version.");
  }
  if (!owner || !repo || kind !== "pull" || !num) {
    throw new BriefError("unsupported_url", "That GitHub link isn't a pull request. It should look like github.com/owner/repo/pull/123.");
  }
  if (!NAME.test(owner) || !NAME.test(repo) || !/^\d+$/.test(num)) {
    throw new BriefError("invalid_url", "That pull request link looks malformed.");
  }
  const number = Number(num);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new BriefError("invalid_url", "That pull request number looks wrong.");
  }
  return { owner, repo: repo.replace(/\.git$/, ""), number };
}
