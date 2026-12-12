import type { ElementType, HTMLAttributes } from "react";
import s from "./Surface.module.css";
import { cx } from "./cx";

export interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  tone?: "default" | "raised" | "sunken" | "flat";
  padding?: "none" | "sm" | "md" | "lg";
}

/** A card-like container. Theme decides whether that means borders, shadows, or neither. */
export function Surface({ as: Tag = "div", tone = "default", padding = "md", className, ...rest }: SurfaceProps) {
  return <Tag className={cx(s.surface, tone !== "default" && s[tone], s[`pad-${padding}`], className)} {...rest} />;
}
