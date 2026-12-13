"use client";
import type { BriefResult } from "@/domain/types";
import { FocusLayout as Layout } from "@/layouts/FocusLayout";
import { EvidenceProvider, useEvidence } from "../evidence/EvidenceContext";
import { EvidencePanel } from "../evidence/EvidencePanel";
import { BriefHeader } from "./BriefHeader";
import { ChangeSection, KnowSection, RepoSection, StartSection, TeamSection } from "./BriefSections";
import { strings } from "@/content/strings";

/** Composes brief content into the Focus layout. No styling decisions live here. */
export function BriefScreen({ result, onNew }: { result: BriefResult; onNew: () => void }) {
  return (
    <EvidenceProvider sources={result.sources}>
      <Inner result={result} onNew={onNew} />
    </EvidenceProvider>
  );
}

function Inner({ result, onNew }: { result: BriefResult; onNew: () => void }) {
  const { selection, close, triggerRef } = useEvidence();
  const { brief } = result;
  return (
    <Layout
      header={<BriefHeader result={result} onNew={onNew} />}
      main={
        <div className="flex flex-col gap-6">
          <ChangeSection brief={brief} />
          <KnowSection brief={brief} />
          <RepoSection brief={brief} />
          <TeamSection brief={brief} />
          <StartSection brief={brief} />
        </div>
      }
      evidence={{
        open: !!selection,
        onClose: close,
        title: strings.evidence.title,
        content: <EvidencePanel />,
        returnFocus: triggerRef,
      }}
    />
  );
}
