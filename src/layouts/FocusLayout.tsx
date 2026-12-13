"use client";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { BriefLayoutProps } from "./types";
import { EvidenceOverlay } from "./EvidenceOverlay";

/** Single reading column. Evidence slides in as a sheet from the right (desktop) or a drawer from the bottom (mobile). */
export function FocusLayout({ header, main, evidence }: BriefLayoutProps) {
  const wide = useMediaQuery("(min-width: 48rem)");
  return (
    <div className="mx-auto flex max-w-(--layout-reading-max) min-w-0 flex-col gap-6">
      {header}
      {main}
      <EvidenceOverlay open={evidence.open} onClose={evidence.onClose} title={evidence.title} returnFocus={evidence.returnFocus} side={wide ? "right" : "bottom"}>
        {evidence.content}
      </EvidenceOverlay>
    </div>
  );
}
