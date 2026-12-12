import type { ThemeDefinition } from "../tokens";
import { paper } from "./paper";

/** Dark theme. Reuses paper's scale and only swaps color + type. */
export const midnight: ThemeDefinition = {
  id: "midnight",
  label: "Midnight",
  tokens: {
    ...paper.tokens,
    colorScheme: "dark",
    color: {
      bg: "#0e1116",
      surface: "#161b22",
      surfaceRaised: "#1c222b",
      surfaceSunken: "#0a0d11",
      text: "#e6edf3",
      textMuted: "#9aa6b2",
      textInverse: "#0e1116",
      border: "#2a313c",
      borderStrong: "#3d4654",
      accent: "#7aa2ff",
      accentHover: "#9bb9ff",
      accentText: "#0e1116",
      accentSoft: "#1d2a4a",
      focus: "#9bb9ff",
      info: "#7aa2ff",
      infoSoft: "#1d2a4a",
      success: "#56d39a",
      successSoft: "#12301f",
      warning: "#f2c35b",
      warningSoft: "#3a2c0c",
      danger: "#ff7b72",
      dangerSoft: "#3d1512",
      highlight: "#5a4b00",
      overlay: "rgba(0, 0, 0, 0.6)",
    },
    font: { ...paper.tokens.font, heading: paper.tokens.font.body },
    shadow: {
      sm: "0 1px 2px rgba(0, 0, 0, 0.4)",
      md: "0 6px 18px rgba(0, 0, 0, 0.45)",
      lg: "0 18px 48px rgba(0, 0, 0, 0.6)",
    },
  },
};
