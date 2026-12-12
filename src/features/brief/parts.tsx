"use client";
import type { ReactNode } from "react";
import { Heading, Stack, Surface, Text } from "@/ui";
import s from "./Brief.module.css";

export function Section({ n, title, id, children }: { n: number; title: string; id: string; children: ReactNode }) {
  return (
    <Surface as="section" aria-labelledby={id} padding="lg">
      <Stack gap={5}>
        <Stack direction="row" gap={3} align="baseline">
          <span className={s.sectionNumber} aria-hidden>{String(n).padStart(2, "0")}</span>
          <Heading level={2} id={id}>{title}</Heading>
        </Stack>
        {children}
      </Stack>
    </Surface>
  );
}

export function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap={3}>
      <Text variant="label" as="h3">{title}</Text>
      {children}
    </Stack>
  );
}

export function List({ ordered, children }: { ordered?: boolean; children: ReactNode }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className={ordered ? `${s.list} ${s.ordered}` : s.list}>{children}</Tag>;
}

export function Item({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <li className={s.item}>
      <span className={s.itemText}>{children}</span>
      {trailing}
    </li>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <Text size="sm" tone="muted">{children}</Text>;
}
