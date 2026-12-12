import type { ThemeDefinition, ThemeTokens } from "./tokens";

function kebab(s: string): string {
  return s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * Flattens tokens into CSS custom properties:
 *   color.surfaceRaised -> --color-surface-raised
 *   space.4             -> --space-4
 *   colorScheme         -> --color-scheme
 */
export function tokensToCssVars(tokens: ThemeTokens): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (obj: Record<string, unknown>, prefix: string) => {
    for (const [key, value] of Object.entries(obj)) {
      const name = prefix ? `${prefix}-${kebab(key)}` : kebab(key);
      if (value && typeof value === "object") walk(value as Record<string, unknown>, name);
      else out[`--${name}`] = String(value);
    }
  };
  walk(tokens as unknown as Record<string, unknown>, "");
  return out;
}

/** Builds one stylesheet with a `[data-theme="id"]` block per theme. The default theme also applies to `:root`. */
export function buildThemeStylesheet(themes: ThemeDefinition[], defaultId: string): string {
  return themes
    .map((t) => {
      const vars = Object.entries(tokensToCssVars(t.tokens))
        .map(([k, v]) => `${k}:${v};`)
        .join("");
      const selector = t.id === defaultId ? `:root,[data-theme="${t.id}"]` : `[data-theme="${t.id}"]`;
      return `${selector}{${vars}color-scheme:${t.tokens.colorScheme};}`;
    })
    .join("\n");
}
