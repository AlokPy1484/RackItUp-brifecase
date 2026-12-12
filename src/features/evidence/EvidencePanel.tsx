"use client";
import { useEffect, useRef } from "react";
import { Badge, Chip, CodeExcerpt, ExternalLink, Heading, Stack, Text } from "@/ui";
import { findQuote } from "@/domain/brief/quote";
import { SOURCE_TYPE_LABEL } from "@/domain/brief/markdown";
import type { SourceType } from "@/domain/types";
import { strings } from "@/content/strings";
import { useEvidence } from "./EvidenceContext";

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

  return (
    <Stack gap={4}>
      <Stack gap={2}>
        <Stack direction="row" gap={2} align="center" wrap>
          <Badge tone="accent">{src.id}</Badge>
          <Badge tone="neutral">{SOURCE_TYPE_LABEL[src.type]}</Badge>
        </Stack>
        <Heading level={2} size="sm" ref={headingRef} tabIndex={-1}>{src.title}</Heading>
        {src.url ? (
          <Text size="sm"><ExternalLink href={src.url}>{strings.evidence.openOriginal}</ExternalLink></Text>
        ) : (
          <Text size="sm" tone="muted">{strings.evidence.sampleNoLink}</Text>
        )}
      </Stack>
      <CodeExcerpt ref={markRef} text={src.excerpt} highlight={range} prose={!CODE_TYPES.includes(src.type)} />
      {!range && <Text size="xs" tone="muted">{strings.evidence.quoteNotHighlighted}</Text>}
      {src.truncated && <Text size="xs" tone="warning">{strings.evidence.truncated}</Text>}
      {uniqueSiblings.length > 1 && (
        <Stack gap={2}>
          <Text variant="label" as="span">{strings.evidence.otherSources}</Text>
          <Stack direction="row" gap={2} wrap>
            {uniqueSiblings.map((c, i) => (
              <Chip
                key={`${c.sourceId}-${i}`}
                selected={c.sourceId === selection.sourceId && c.quote === selection.quote}
                onClick={() => switchTo(c)}
                aria-label={`Show source ${c.sourceId}`}
              >
                {c.sourceId}
              </Chip>
            ))}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}

export function EvidencePlaceholder() {
  return (
    <Stack gap={2}>
      <Text variant="label" as="span">{strings.evidence.placeholderTitle}</Text>
      <Text size="sm" tone="muted">{strings.evidence.placeholder}</Text>
    </Stack>
  );
}
