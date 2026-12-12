import { describe, expect, it } from "vitest";
import { parsePrUrl } from "@/domain/github/parseUrl";

describe("parsePrUrl", () => {
  it("accepts standard and sub-page PR URLs", () => {
    expect(parsePrUrl("https://github.com/vercel/next.js/pull/123")).toEqual({ owner: "vercel", repo: "next.js", number: 123 });
    expect(parsePrUrl("github.com/a/b/pull/7/files")).toEqual({ owner: "a", repo: "b", number: 7 });
    expect(parsePrUrl("  https://www.github.com/a/b/pull/7#discussion_r1 ")).toEqual({ owner: "a", repo: "b", number: 7 });
  });
  it("rejects unsupported links with clear codes", () => {
    expect(() => parsePrUrl("")).toThrow(/Paste/);
    expect(() => parsePrUrl("https://gitlab.com/a/b/-/merge_requests/1")).toThrowError(expect.objectContaining({ code: "unsupported_url" }));
    expect(() => parsePrUrl("https://github.com/a/b/issues/1")).toThrowError(expect.objectContaining({ code: "unsupported_url" }));
    expect(() => parsePrUrl("https://github.com/a/b")).toThrowError(expect.objectContaining({ code: "unsupported_url" }));
    expect(() => parsePrUrl("https://github.com/a/b/pull/abc")).toThrowError(expect.objectContaining({ code: "invalid_url" }));
  });
});
