"use client";
import type React from "react";
import { TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import type { Brief } from "@/domain/types";
import { strings } from "@/content/strings";
import { Citations } from "../evidence/Citations";
import { Dot, Empty, Item, List, Section, Sub, type Tone } from "./parts";

const t = strings.brief;
const FEEDBACK_TONE: Record<string, Tone> = { open: "warning", resolved: "success", unknown: "neutral" };

/** Inline paragraph with trailing source chips. */
function Para({ children, trailing, className }: { children: React.ReactNode; trailing: React.ReactNode; className?: string }) {
  return (
    <p className={className}>
      <span className="mr-2">{children}</span>
      {trailing}
    </p>
  );
}

export function ChangeSection({ brief }: { brief: Brief }) {
  const c = brief.change;
  return (
    <Section n={1} id="sec-change" title={t.sections.change.title}>
      <Sub title={t.sections.change.problem}>
        <Para trailing={<Citations {...c.problem} />}>{c.problem.text}</Para>
      </Sub>
      {c.behaviorChanges.length > 0 && (
        <Sub title={t.sections.change.behavior}>
          <List>{c.behaviorChanges.map((b, i) => <Item key={i} trailing={<Citations {...b} />}>{b.text}</Item>)}</List>
        </Sub>
      )}
      <Sub title={t.sections.change.feedback}>
        {c.feedback.length ? (
          <List>
            {c.feedback.map((f, i) => (
              <Item key={i} trailing={<Citations {...f} />}>
                <Badge variant="outline" className="mr-1.5 align-middle"><Dot tone={FEEDBACK_TONE[f.status]} />{t.feedbackStatus[f.status]}</Badge>{f.text}
              </Item>
            ))}
          </List>
        ) : <Empty>{t.sections.change.noFeedback}</Empty>}
      </Sub>
    </Section>
  );
}

export function KnowSection({ brief }: { brief: Brief }) {
  const items = [...brief.prerequisites].sort((a, b) => (a.level === b.level ? 0 : a.level === "must" ? -1 : 1));
  return (
    <Section n={2} id="sec-know" title={t.sections.know.title}>
      {items.length ? (
        <List>
          {items.map((p, i) => (
            <Item key={i} trailing={<Citations {...p} />}>
              <Badge variant={p.level === "must" ? "default" : "secondary"} className="mr-1.5 align-middle">
                {p.level === "must" ? t.sections.know.must : t.sections.know.helpful}
              </Badge>
              <strong className="font-medium">{p.topic}.</strong> {p.reason}
            </Item>
          ))}
        </List>
      ) : <Empty>{t.sections.know.empty}</Empty>}
    </Section>
  );
}

export function RepoSection({ brief }: { brief: Brief }) {
  const r = brief.repoPatterns;
  return (
    <Section n={3} id="sec-repo" title={t.sections.repo.title}>
      {r.firstFile && (
        <Sub title={t.sections.repo.firstFile}>
          <Para trailing={<Citations {...r.firstFile} />}><code>{r.firstFile.path}</code> {r.firstFile.reason}</Para>
        </Sub>
      )}
      {r.items.length ? (
        <List>
          {r.items.map((it, i) => (
            <Item key={i} trailing={<Citations {...it} />}>
              <Badge variant="outline" className="mr-1.5 align-middle">{it.kind}</Badge>
              <strong className="font-medium">{it.name}</strong>
              {it.path && <> <code>{it.path}</code></>}. {it.note}
            </Item>
          ))}
        </List>
      ) : <Empty>{t.sections.repo.empty}</Empty>}
    </Section>
  );
}

export function TeamSection({ brief }: { brief: Brief }) {
  const tp = brief.teamProcess;
  return (
    <Section n={4} id="sec-team" title={t.sections.team.title}>
      {!tp.docsRead && (
        <Alert>
          <TriangleAlertIcon className="text-warning" />
          <AlertDescription>{t.sections.team.noDocs}</AlertDescription>
        </Alert>
      )}
      <Sub title={t.sections.team.rules}>
        {tp.rules.length ? (
          <List>
            {tp.rules.map((r, i) => (
              <Item key={i} trailing={r.verified ? <Citations {...r} /> : <Badge variant="outline" className="align-middle"><Dot tone="warning" />{t.sections.team.notVerified}</Badge>}>{r.text}</Item>
            ))}
          </List>
        ) : <Empty>{t.sections.team.noRules}</Empty>}
      </Sub>
      <Sub title={t.sections.team.requests}>
        {tp.prSpecificRequests.length ? (
          <List>{tp.prSpecificRequests.map((r, i) => <Item key={i} trailing={<Citations {...r} />}>{r.text}</Item>)}</List>
        ) : <Empty>{t.sections.team.noRequests}</Empty>}
      </Sub>
    </Section>
  );
}

export function StartSection({ brief }: { brief: Brief }) {
  const st = brief.start;
  return (
    <Section n={5} id="sec-start" title={t.sections.start.title}>
      {st.readingOrder.length > 0 && (
        <Sub title={t.sections.start.reading}>
          <List ordered>
            {st.readingOrder.map((r, i) => (
              <Item key={i} trailing={<Citations {...r} />}><strong className="font-medium">{r.label}.</strong> {r.why}</Item>
            ))}
          </List>
        </Sub>
      )}
      <Sub title={t.sections.start.next}>
        <div className="flex flex-col gap-2.5 rounded-lg border bg-muted/50 p-4">
          <Badge>{t.actionKind[st.nextAction.kind]}</Badge>
          <Para className="text-base" trailing={<Citations {...st.nextAction} />}>{st.nextAction.text}</Para>
        </div>
      </Sub>
    </Section>
  );
}
