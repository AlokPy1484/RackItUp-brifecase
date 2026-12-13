"use client";
import type { ReactNode, Ref } from "react";
import { FileCodeIcon, MessageSquareTextIcon } from "lucide-react";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";

type LineVariant = "default" | "added" | "removed" | "highlighted";

function diffVariant(line: string): LineVariant {
  if (line.startsWith("@@")) return "highlighted";
  if (line.startsWith("+") && !line.startsWith("+++")) return "added";
  if (line.startsWith("-") && !line.startsWith("---")) return "removed";
  return "default";
}

/**
 * Exact source text in a shadcn CodeBlock, with the cited quote highlighted.
 * Diffs get added/removed line styles (the +/- marker moves to the gutter); prose wraps in the body font.
 * The copy button always copies the untouched excerpt.
 */
export function Excerpt({ title, text, highlight, diff, markRef }: {
  title: string;
  text: string;
  /** [start, end) range to highlight. */
  highlight?: [number, number] | null;
  diff?: boolean;
  markRef?: Ref<HTMLElement>;
}) {
  let offset = 0;
  let marked = false;
  const lines = text.split("\n").map((line, i) => {
    const start = offset;
    offset += line.length + 1;
    const variant = diff ? diffVariant(line) : "default";
    // Added/removed lines show their marker in the gutter, so swap it for a space (keeps alignment and offsets).
    const shown = variant === "added" || variant === "removed" ? ` ${line.slice(1)}` : line;
    let content: ReactNode = shown;
    if (highlight) {
      const a = Math.max(highlight[0] - start, 0);
      const b = Math.min(highlight[1] - start, shown.length);
      if (b > a) {
        content = (
          <>
            {shown.slice(0, a)}
            <mark ref={marked ? undefined : markRef} className="rounded-sm bg-highlight px-px text-foreground">
              {shown.slice(a, b)}
            </mark>
            {shown.slice(b)}
          </>
        );
        marked = true;
      }
    }
    return (
      <CodeBlockLine key={i} variant={variant} className={variant === "added" ? "after:text-success" : undefined}>
        {content}
      </CodeBlockLine>
    );
  });

  return (
    <CodeBlock size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>
          {diff ? <FileCodeIcon /> : <MessageSquareTextIcon />}
          {title}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={text} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap className={diff ? undefined : "font-sans text-sm leading-relaxed [&_code]:font-sans"}>
        {lines}
      </CodeBlockContent>
    </CodeBlock>
  );
}
