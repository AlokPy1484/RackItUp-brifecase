import type { HTMLAttributes } from "react";
import s from "./Badge.module.css";
import { cx } from "./cx";

export type Tone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";

export function Badge({ tone = "neutral", className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return <span className={cx(s.badge, s[tone], className)} {...rest} />;
}
