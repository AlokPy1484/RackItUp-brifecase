import { describe, expect, it } from "vitest";
import { buildThemeStylesheet, themes, tokensToCssVars } from "@/theme";
import { shadcn } from "@/theme/themes/shadcn";

describe("theme stylesheet", () => {
  it("emits shadcn variable names for every theme", () => {
    for (const t of themes) {
      const vars = tokensToCssVars(t.tokens);
      for (const name of ["--background", "--foreground", "--primary", "--muted-foreground", "--border", "--ring", "--radius"]) {
        expect(vars[name], `${t.id} ${name}`).toBeTruthy();
      }
    }
  });

  it("puts the default theme on :root and adds a .dark block for themes with a dark variant", () => {
    const css = buildThemeStylesheet(themes, "shadcn");
    expect(css).toContain(':root,[data-theme="shadcn"]{');
    expect(css).toContain('[data-theme="shadcn"].dark{');
    expect(css).toContain(`--background:${shadcn.dark!.color.bg};`);
    expect(css).not.toContain('[data-theme="paper"].dark');
  });
});
