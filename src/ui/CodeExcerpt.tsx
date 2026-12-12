import { forwardRef } from "react";
import s from "./CodeExcerpt.module.css";
import { cx } from "./cx";

export interface CodeExcerptProps {
  text: string;
  /** [start, end) range to highlight. */
  highlight?: [number, number] | null;
  /** Render as prose (comments, docs) rather than code. Still exact text. */
  prose?: boolean;
  className?: string;
}

/** Shows exact source text with an optional highlighted span. Wraps long lines (no horizontal scroll). */
export const CodeExcerpt = forwardRef<HTMLElement, CodeExcerptProps>(function CodeExcerpt({ text, highlight, prose, className }, ref) {
  const content = highlight ? (
    <>
      {text.slice(0, highlight[0])}
      <mark ref={ref} className={s.mark}>{text.slice(highlight[0], highlight[1])}</mark>
      {text.slice(highlight[1])}
    </>
  ) : (
    text
  );
  return <pre className={cx(s.pre, prose && s.prose, className)}>{content}</pre>;
});
