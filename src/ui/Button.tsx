import { forwardRef, type ButtonHTMLAttributes } from "react";
import s from "./Button.module.css";
import { cx } from "./cx";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "link";
  size?: "sm" | "md";
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", fullWidth, className, type = "button", ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={cx(s.button, s[variant], s[size], fullWidth && s.full, className)} {...rest} />;
});
