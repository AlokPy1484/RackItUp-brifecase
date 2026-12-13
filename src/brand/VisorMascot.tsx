import { useId } from "react";
import { cn } from "@/lib/utils";

/*
 * Visor, the Briefcase mascot: a graphite case whose latch is a glowing visor.
 * This is fixed brand artwork (like a logo image), so its colors live here rather than in theme tokens.
 * `animated` adds a gentle float, a pulsing visor glow and eyes that scan left to right.
 * Motion turns off for people who ask for reduced motion.
 */
const css = `
@keyframes visor-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes visor-shadow{0%,100%{transform:scaleX(1);opacity:.28}50%{transform:scaleX(.8);opacity:.16}}
@keyframes visor-scan{0%,12%,100%{transform:translateX(-4px)}45%,62%{transform:translateX(4px)}}
@keyframes visor-glow{0%,100%{opacity:.35}50%{opacity:1}}
.visor-o{transform-box:fill-box;transform-origin:50% 50%}
.visor-anim .visor-bob{animation:visor-bob 3.2s ease-in-out infinite}
.visor-anim .visor-shadow{animation:visor-shadow 3.2s ease-in-out infinite}
.visor-anim .visor-scan{animation:visor-scan 3.6s ease-in-out infinite}
.visor-anim .visor-glow{animation:visor-glow 2.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.visor-anim .visor-o{animation:none}}
`;

export function VisorMascot({ animated = false, className }: { animated?: boolean; className?: string }) {
  const id = useId();
  const body = `visor-body-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="6 8 52 52"
      aria-hidden
      focusable="false"
      className={cn("shrink-0 overflow-visible", animated && "visor-anim", className)}
    >
      <style>{css}</style>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A5F6D" />
          <stop offset="1" stopColor="#262930" />
        </linearGradient>
      </defs>
      {animated && <ellipse className="visor-o visor-shadow" cx="32" cy="58.5" rx="17" ry="2.6" fill="#05060A" opacity="0.28" />}
      <g className="visor-o visor-bob">
        <path d="M24 20v-4.5a4.5 4.5 0 0 1 4.5-4.5h7a4.5 4.5 0 0 1 4.5 4.5V20" fill="none" stroke="#2F323B" strokeWidth="3.6" strokeLinecap="round" />
        <rect x="9" y="20" width="46" height="34" rx="10" fill="#16181D" />
        <rect x="9" y="18" width="46" height="33" rx="10" fill={`url(#${body})`} />
        <rect x="14" y="21" width="24" height="2.6" rx="1.3" fill="#FFFFFF" opacity="0.2" />
        <rect x="14" y="27.5" width="36" height="12" rx="6" fill="#0A0C0F" />
        <rect className="visor-o visor-glow" x="14" y="27.5" width="36" height="12" rx="6" fill="none" stroke="#5EF2C3" strokeWidth="1.2" opacity={animated ? undefined : 0.8} />
        <g className="visor-o visor-scan">
          <circle cx="27" cy="33.5" r="2.6" fill="#7CFFD4" />
          <circle cx="37" cy="33.5" r="2.6" fill="#7CFFD4" />
        </g>
        <circle cx="15.5" cy="45.5" r="1.4" fill="#7A7F8E" />
        <circle cx="48.5" cy="45.5" r="1.4" fill="#7A7F8E" />
        <rect x="24" y="44.9" width="16" height="1.3" rx="0.65" fill="#3E424D" />
      </g>
    </svg>
  );
}
