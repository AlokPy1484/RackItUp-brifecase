/**
 * Design token contract.
 *
 * Every theme must provide exactly this shape. UI code never reads these
 * values directly; it uses the CSS custom properties generated from them
 * (see `cssVars.ts`), e.g. `var(--color-surface)` or `var(--space-4)`.
 *
 * To restyle the app: add or edit a file in `./themes`, register it in
 * `./themes/index.ts`. To add a new token: add it here, then to each theme;
 * TypeScript will tell you which themes are missing it.
 */
export interface ThemeTokens {
  /** Hint for native controls/scrollbars. */
  colorScheme: "light" | "dark";
  color: {
    bg: string;
    surface: string;
    surfaceRaised: string;
    surfaceSunken: string;
    text: string;
    textMuted: string;
    textInverse: string;
    border: string;
    borderStrong: string;
    accent: string;
    accentHover: string;
    accentText: string;
    accentSoft: string;
    focus: string;
    info: string;
    infoSoft: string;
    success: string;
    successSoft: string;
    warning: string;
    warningSoft: string;
    danger: string;
    dangerSoft: string;
    highlight: string;
    overlay: string;
  };
  font: {
    body: string;
    heading: string;
    mono: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    "2xl": string;
    "3xl": string;
  };
  fontWeight: {
    regular: string;
    medium: string;
    bold: string;
    heading: string;
  };
  lineHeight: {
    tight: string;
    normal: string;
    relaxed: string;
  };
  letterSpacing: {
    heading: string;
    label: string;
  };
  /** Text transform for small labels/eyebrows ("none" | "uppercase"). */
  labelCase: string;
  space: {
    0: string;
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
    6: string;
    8: string;
    10: string;
    12: string;
  };
  radius: {
    sm: string;
    md: string;
    lg: string;
    pill: string;
    /** Base radius for shadcn/ui components (`--radius`). Tailwind's rounded-sm…rounded-4xl scale from it. */
    base: string;
  };
  borderWidth: {
    thin: string;
    thick: string;
  };
  shadow: {
    sm: string;
    md: string;
    lg: string;
  };
  motion: {
    fast: string;
    normal: string;
    easing: string;
  };
  layout: {
    contentMax: string;
    readingMax: string;
    asideWidth: string;
    sheetMaxHeight: string;
  };
}

export interface ThemeDefinition {
  id: string;
  label: string;
  tokens: ThemeTokens;
  /**
   * Optional dark variant. When present, the light/dark/system mode switch
   * applies to this theme and the `.dark` class on <html> selects these tokens.
   */
  dark?: ThemeTokens;
}
