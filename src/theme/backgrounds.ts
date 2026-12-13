/**
 * Settings for the start page's animated Gradient ASCII background (React Bits).
 * Raw colors live here, in src/theme, like every other color in the app.
 */
export const gradientAsciiBackground = {
  /** Light ramp, from the edge of the shadow to the brightest point. */
  colors: ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"],
  density: 0.79,
  glyphOpacity: 0.76,
  flicker: 0.05,
} as const;
