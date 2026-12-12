import { forwardRef, type ButtonHTMLAttributes } from "react";
import s from "./Chip.module.css";
import { cx } from "./cx";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Small pressable token (used for source citations). */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip({ selected, className, type = "button", ...rest }, ref) {
  return <button ref={ref} type={type} aria-pressed={selected} className={cx(s.chip, selected && s.selected, className)} {...rest} />;
});
