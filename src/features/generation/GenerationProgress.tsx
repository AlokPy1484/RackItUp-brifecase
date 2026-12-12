"use client";
import { useEffect, useRef } from "react";
import { Button, Heading, Stack, Steps, Surface, Text, type Step } from "@/ui";
import { strings } from "@/content/strings";

export function GenerationProgress({ url, steps, onCancel }: { url: string; steps: Step[]; onCancel: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const active = steps.find((s) => s.status === "active");
  return (
    <Surface tone="raised" padding="lg">
      <Stack gap={5}>
        <Stack gap={2}>
          <Heading level={1} size="lg" ref={headingRef} tabIndex={-1}>{strings.progress.title}</Heading>
          <Text size="sm" tone="muted" variant="mono">{url}</Text>
        </Stack>
        <Steps steps={steps} label={strings.progress.stagesLabel} />
        <div aria-live="polite" className="visually-hidden">{active?.label}</div>
        <div>
          <Button variant="ghost" size="sm" onClick={onCancel}>{strings.progress.cancel}</Button>
        </div>
      </Stack>
    </Surface>
  );
}
