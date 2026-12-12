import type { CSSProperties, ElementType, HTMLAttributes } from "react";
import type { ThemeTokens } from "@/theme";
import s from "./Stack.module.css";
import { cx } from "./cx";

type Space = keyof ThemeTokens["space"];

export interface StackProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  gap?: Space;
  direction?: "column" | "row";
  wrap?: boolean;
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between";
}

/** Flex layout primitive. Spacing always comes from the theme's space scale. */
export function Stack({ as: Tag = "div", gap = 4, direction = "column", wrap, align, justify, className, style, ...rest }: StackProps) {
  return (
    <Tag
      className={cx(s.stack, direction === "row" && s.row, wrap && s.wrap, align && s[`align-${align}`], justify && s[`justify-${justify}`], className)}
      style={{ "--stack-gap": `var(--space-${gap})`, ...style } as CSSProperties}
      {...rest}
    />
  );
}
