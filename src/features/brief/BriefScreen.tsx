"use client";
import { Stack } from "@/ui";
import type { BriefResult } from "@/domain/types";
import { getLayout } from "@/layouts/registry";
import { useAppearance } from "../appearance/AppearanceProvider";
import { EvidenceProvider, useEvidence } from "../evidence/EvidenceContext";
import { EvidencePanel, EvidencePlaceholder } from "../evidence/EvidencePanel";
import { BriefHeader } from "./BriefHeader";
import { ChangeSection, KnowSection, RepoSection, StartSection, TeamSection } from "./BriefSections";
import { strings } from "@/content/strings";

/** Composes brief content into whichever layout is active. No styling decisions live here. */
export function BriefScreen({ result, onNew }: { result: BriefResult; onNew: () => void }) {
  return (
    <EvidenceProvider sources={result.sources}>
      <Inner result={result} onNew={onNew} />
    </EvidenceProvider>
  );
}

function Inner({ result, onNew }: { result: BriefResult; onNew: () => void }) {
  const { layoutId } = useAppearance();
  const { selection, close } = useEvidence();
  const { Component: Layout } = getLayout(layoutId);
  const { brief } = result;
  return (
    <Layout
      header={<BriefHeader result={result} onNew={onNew} />}
      main={
        <Stack gap={6}>
          <ChangeSection brief={brief} />
          <KnowSection brief={brief} />
          <RepoSection brief={brief} />
          <TeamSection brief={brief} />
          <StartSection brief={brief} />
        </Stack>
      }
      evidence={{
        open: !!selection,
        onClose: close,
        title: strings.evidence.title,
        content: <EvidencePanel />,
        placeholder: <EvidencePlaceholder />,
      }}
    />
  );
}
