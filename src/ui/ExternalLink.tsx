import type { AnchorHTMLAttributes } from "react";
import s from "./ExternalLink.module.css";
import { cx } from "./cx";

export function ExternalLink({ className, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cx(s.link, className)} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
