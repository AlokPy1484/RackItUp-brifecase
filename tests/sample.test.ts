import { describe, expect, it } from "vitest";
import { getSampleBrief } from "@/domain/sample/civicPortal";
import { briefToMarkdown } from "@/domain/brief/markdown";

describe("sample brief", () => {
  const r = getSampleBrief();
  it("is labeled and has no links", () => {
    expect(r.isSample).toBe(true);
    expect(r.pr.url).toBeNull();
    expect(r.sources.every((s) => s.url === null)).toBe(true);
  });
  it("keeps every sample quote after verification", () => {
    const all = JSON.stringify(r.brief);
    expect(all).not.toContain('"unsupported":true');
    expect(r.brief.change.feedback).toHaveLength(1);
    expect(r.brief.teamProcess.rules.every((x) => x.verified)).toBe(true);
  });
  it("exports markdown with citations and a sample label", () => {
    const md = briefToMarkdown(r);
    expect(md).toContain("Sample brief");
    expect(md).toMatch(/\[S2\]/);
    expect(md).toContain("## Sources");
    expect(md).toContain("sample excerpt, no link");
  });
});
