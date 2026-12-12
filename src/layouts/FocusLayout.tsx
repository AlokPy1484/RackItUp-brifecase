"use client";
import { Sheet } from "@/ui";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { BriefLayoutProps } from "./types";
import s from "./FocusLayout.module.css";
import { strings } from "@/content/strings";

/** Single reading column. Evidence slides in as a drawer (desktop) or sheet (mobile). */
export function FocusLayout({ header, main, evidence }: BriefLayoutProps) {
  const wide = useMediaQuery("(min-width: 48rem)");
  return (
    <div className={s.column}>
      {header}
      {main}
      <Sheet open={evidence.open} onClose={evidence.onClose} title={evidence.title} side={wide ? "right" : "bottom"} closeLabel={strings.evidence.close}>
        {evidence.content}
      </Sheet>
    </div>
  );
}
