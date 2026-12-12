"use client";
import { Button, Sheet, Stack, Surface } from "@/ui";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { BriefLayoutProps } from "./types";
import s from "./SplitLayout.module.css";
import { strings } from "@/content/strings";

/** Must match the min-width in SplitLayout.module.css. */
export const WIDE = "(min-width: 64rem)";

/** Brief on the left, evidence pinned on the right. On narrow screens evidence opens in a bottom sheet. */
export function SplitLayout({ header, main, evidence }: BriefLayoutProps) {
  const wide = useMediaQuery(WIDE);
  return (
    <div className={s.grid}>
      <div className={s.header}>{header}</div>
      <div className={s.main}>{main}</div>
      <aside
        className={s.aside}
        aria-label={strings.evidence.regionLabel}
        onKeyDown={(e) => {
          if (e.key === "Escape" && evidence.open) {
            e.stopPropagation();
            evidence.onClose();
          }
        }}
      >
        <Surface tone="raised">
          {evidence.open ? (
            <Stack gap={3}>
              <Stack direction="row" justify="end">
                <Button variant="ghost" size="sm" onClick={evidence.onClose}>{strings.evidence.close}</Button>
              </Stack>
              {evidence.content}
            </Stack>
          ) : (
            evidence.placeholder
          )}
        </Surface>
      </aside>
      {!wide && (
        <Sheet open={evidence.open} onClose={evidence.onClose} title={evidence.title} side="bottom" closeLabel={strings.evidence.close}>
          {evidence.content}
        </Sheet>
      )}
    </div>
  );
}
