"use client";
import GradientASCII from "@/vendor/react-bits/GradientASCII";
import { gradientAsciiBackground as bg } from "@/theme/backgrounds";
import { useAppearance } from "../appearance/AppearanceProvider";

/**
 * Full-screen animated background for the start page. Sits behind the page content and ignores the pointer
 * (the effect listens on window, so the cursor scramble still works). Reduced motion is handled inside the
 * component: it draws one still frame.
 */
export function StartBackground() {
  const { isDark } = useAppearance();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <GradientASCII
        key={isDark ? "dark" : "light"}
        colors={[...bg.colors]}
        density={bg.density}
        glyphOpacity={bg.glyphOpacity}
        flicker={bg.flicker}
        lightMode={!isDark}
      />
    </div>
  );
}
