"use client";
import { Badge, Stack, Text, type Tone } from "@/ui";
import type { Brief } from "@/domain/types";
import { strings } from "@/content/strings";
import { Citations } from "../evidence/Citations";
import { Empty, Item, List, Section, Sub } from "./parts";
import s from "./Brief.module.css";

const t = strings.brief;
const FEEDBACK_TONE: Record<string, Tone> = { open: "warning", resolved: "success", unknown: "neutral" };

export function ChangeSection({ brief }: { brief: Brief }) {
  const c = brief.change;
  return (
    <Section n={1} id="sec-change" title={t.sections.change.title}>
      <Sub title={t.sections.change.problem}>
        <Text><span className={s.itemText}>{c.problem.text}</span><Citations {...c.problem} /></Text>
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
                <Badge tone={FEEDBACK_TONE[f.status]}>{t.feedbackStatus[f.status]}</Badge> {f.text}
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
              <Badge tone={p.level === "must" ? "accent" : "neutral"}>{p.level === "must" ? t.sections.know.must : t.sections.know.helpful}</Badge>{" "}
              <strong>{p.topic}.</strong> {p.reason}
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
          <Text><code>{r.firstFile.path}</code> <span className={s.itemText}>{r.firstFile.reason}</span><Citations {...r.firstFile} /></Text>
        </Sub>
      )}
      {r.items.length ? (
        <List>
          {r.items.map((it, i) => (
            <Item key={i} trailing={<Citations {...it} />}>
              <Badge tone="info">{it.kind}</Badge> <strong>{it.name}</strong>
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
      {!tp.docsRead && <Text size="sm" tone="warning">{t.sections.team.noDocs}</Text>}
      <Sub title={t.sections.team.rules}>
        {tp.rules.length ? (
          <List>
            {tp.rules.map((r, i) => (
              <Item key={i} trailing={r.verified ? <Citations {...r} /> : <Badge tone="warning">{t.sections.team.notVerified}</Badge>}>{r.text}</Item>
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
              <Item key={i} trailing={<Citations {...r} />}><strong>{r.label}.</strong> {r.why}</Item>
            ))}
          </List>
        </Sub>
      )}
      <Sub title={t.sections.start.next}>
        <div className={s.next}>
          <Stack gap={2}>
            <div><Badge tone="accent">{t.actionKind[st.nextAction.kind]}</Badge></div>
            <Text size="lg"><span className={s.itemText}>{st.nextAction.text}</span><Citations {...st.nextAction} /></Text>
          </Stack>
        </div>
      </Sub>
    </Section>
  );
}
