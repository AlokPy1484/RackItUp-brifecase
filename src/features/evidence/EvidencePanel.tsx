"use client";
import { useEffect, useRef } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { findQuote } from "@/domain/brief/quote";
import { SOURCE_TYPE_LABEL } from "@/domain/brief/markdown";
import type { SourceType } from "@/domain/types";
import { strings } from "@/content/strings";
import { useEvidence } from "./EvidenceContext";
import { Excerpt } from "./Excerpt";

const CODE_TYPES: SourceType[] = ["diff"];

/** Shows the exact excerpt for the selected source. Never regenerates text. */
export function EvidencePanel() {
  const { sources, selection, switchTo } = useEvidence();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const markRef = useRef<HTMLElement>(null);
  const src = selection ? sources.get(selection.sourceId) : undefined;
  const range = src && selection?.quote ? findQuote(src.excerpt, selection.quote) : null;

  useEffect(() => {
    if (!src) return;
    headingRef.current?.focus({ preventScroll: true });
    markRef.current?.scrollIntoView({ block: "nearest" });
  }, [src, selection?.quote]);

  if (!src || !selection) return null;
  const uniqueSiblings = selection.siblings.filter((c, i, a) => a.findIndex((x) => x.sourceId === c.sourceId && x.quote === c.quote) === i);
  const selectedIndex = uniqueSiblings.findIndex((c) => c.sourceId === selection.sourceId && c.quote === selection.quote);
  const isCode = CODE_TYPES.includes(src.type);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="font-mono">{src.id}</Badge>
          <Badge variant="outline">{SOURCE_TYPE_LABEL[src.type]}</Badge>
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-base leading-snug font-semibold [overflow-wrap:anywhere]">
          {src.title}
        </h2>
        {src.url ? (
          <a
            href={src.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
          >
            {strings.evidence.openOriginal}
            <ArrowUpRightIcon className="size-3.5" aria-hidden />
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">{strings.evidence.sampleNoLink}</p>
        )}
      </div>
      <Excerpt
        title={src.path ?? strings.evidence.excerpt}
        text={src.excerpt}
        highlight={range}
        diff={isCode}
        markRef={markRef}
      />
      {(!range || src.truncated) && (
        <div className="flex flex-col gap-1 text-xs">
          {!range && <p className="text-muted-foreground">{strings.evidence.quoteNotHighlighted}</p>}
          {src.truncated && <p className="text-warning">{strings.evidence.truncated}</p>}
        </div>
      )}
      {uniqueSiblings.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-muted-foreground">{strings.evidence.otherSources}</span>
          <ToggleGroup
            variant="outline"
            size="sm"
            className="flex-wrap"
            value={[String(selectedIndex)]}
            onValueChange={(v) => {
              const c = uniqueSiblings[Number(v[0])];
              if (v[0] !== undefined && c) switchTo(c);
            }}
          >
            {uniqueSiblings.map((c, i) => (
              <ToggleGroupItem key={`${c.sourceId}-${i}`} value={String(i)} aria-label={`Show source ${c.sourceId}`} className="font-mono">
                {c.sourceId}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
    </div>
  );
}
