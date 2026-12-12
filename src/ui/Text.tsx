import type { ElementType, HTMLAttributes, Ref } from "react";
import s from "./Text.module.css";
import { cx } from "./cx";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: "xs" | "sm" | "md" | "lg";
  tone?: "default" | "muted" | "danger" | "success" | "warning";
  variant?: "body" | "label" | "mono";
  strong?: boolean;
}

export function Text({ as: Tag = "p", size = "md", tone = "default", variant = "body", strong, className, ...rest }: TextProps) {
  return (
    <Tag
      className={cx(
        s.text,
        size === "sm" && s.small,
        size === "xs" && s.xs,
        size === "lg" && s.lg,
        tone !== "default" && s[tone],
        variant === "label" && s.label,
        variant === "mono" && s.mono,
        strong && s.strong,
        className,
      )}
      {...rest}
    />
  );
}

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4;
  /** Visual size, independent of semantic level. */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  ref?: Ref<HTMLHeadingElement>;
}

export function Heading({ level = 2, size, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  const visual = size ?? (({ 1: "xl", 2: "lg", 3: "md", 4: "sm" } as const)[level]);
  return <Tag className={cx(s.heading, s[`h-${visual}`], className)} {...rest} />;
}
