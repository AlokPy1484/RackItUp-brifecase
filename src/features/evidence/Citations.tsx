"use client";
import { Badge, Chip, Stack } from "@/ui";
import type { Citation } from "@/domain/types";
import { SOURCE_TYPE_LABEL } from "@/domain/brief/markdown";
import { strings } from "@/content/strings";
import { useEvidence } from "./EvidenceContext";

/** Source chips for one claim. Shows a "No source" label when nothing backs it. */
export function Citations({ citations, unsupported }: { citations: Citation[]; unsupported?: boolean }) {
  const { sources, selection, select } = useEvidence();
  if (unsupported || citations.length === 0) {
    return <Badge tone="warning" title={strings.brief.noSourceHint}>{strings.brief.noSource}</Badge>;
  }
  return (
    <Stack as="span" direction="row" gap={1} wrap align="center" style={{ display: "inline-flex" }}>
      {citations.map((c, i) => {
        const src = sources.get(c.sourceId);
        if (!src) return null;
        const selected = selection?.sourceId === c.sourceId && selection?.quote === c.quote;
        return (
          <Chip
            key={`${c.sourceId}-${i}`}
            selected={selected}
            aria-label={`Source ${c.sourceId}: ${SOURCE_TYPE_LABEL[src.type]}, ${src.title}`}
            title={`${SOURCE_TYPE_LABEL[src.type]}: ${src.title}`}
            onClick={(e) => select({ sourceId: c.sourceId, quote: c.quote, siblings: citations }, e.currentTarget)}
          >
            {c.sourceId}
          </Chip>
        );
      })}
    </Stack>
  );
}
