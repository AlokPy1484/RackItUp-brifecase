"use client";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Citation } from "@/domain/types";
import { SOURCE_TYPE_LABEL } from "@/domain/brief/markdown";
import { strings } from "@/content/strings";
import { Dot } from "../brief/parts";
import { useEvidence } from "./EvidenceContext";

/** Source chips for one claim. Shows a "No source" label when nothing backs it. */
export function Citations({ citations, unsupported }: { citations: Citation[]; unsupported?: boolean }) {
  const { sources, selection, select } = useEvidence();
  if (unsupported || citations.length === 0) {
    return (
      <Tooltip>
        <TooltipTrigger render={<Badge variant="outline" tabIndex={0} className="align-middle" />}>
          <Dot tone="warning" />
          {strings.brief.noSource}
          <span className="sr-only">. {strings.brief.noSourceHint}</span>
        </TooltipTrigger>
        <TooltipContent className="max-w-64">{strings.brief.noSourceHint}</TooltipContent>
      </Tooltip>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1 align-middle">
      {citations.map((c, i) => {
        const src = sources.get(c.sourceId);
        if (!src) return null;
        const selected = selection?.sourceId === c.sourceId && selection?.quote === c.quote;
        const label = `${SOURCE_TYPE_LABEL[src.type]}: ${src.title}`;
        return (
          <Tooltip key={`${c.sourceId}-${i}`}>
            <TooltipTrigger
              render={
                <Toggle
                  variant="outline"
                  size="sm"
                  pressed={selected}
                  aria-label={`Source ${c.sourceId}: ${SOURCE_TYPE_LABEL[src.type]}, ${src.title}`}
                  className="h-6 min-w-6 px-1.5 font-mono text-xs aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                  onClick={(e) => select({ sourceId: c.sourceId, quote: c.quote, siblings: citations }, e.currentTarget)}
                />
              }
            >
              {c.sourceId}
            </TooltipTrigger>
            <TooltipContent className="max-w-72">{label}</TooltipContent>
          </Tooltip>
        );
      })}
    </span>
  );
}
