import { ChevronRight, ExternalLink as ExternalIcon, ShieldCheck } from "lucide-react";
import type { CheckedClaim, LegalSource, RuleAnswer } from "@/legal/types";
import { Badge, Card, ExternalLink, LegalInfoNotice, ReviewBadge, SourceTypeBadge, SupportBadge } from "./ui";
import { ReportErrorButton } from "./report-error";

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line/70 pt-4">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
        <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-surface-2 text-[0.65rem] text-muted">{n}</span>
        {title}
      </h3>
      <div className="text-[0.95rem] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

function ClaimItem({ claim }: { claim: CheckedClaim }) {
  return (
    <li className="rounded-xl border border-line/80 bg-midnight/40 p-3">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <SupportBadge status={claim.status} />
        <span className="text-[0.7rem] uppercase tracking-wide text-faint">Plain-language summary</span>
      </div>
      <p className="text-ink/95">{claim.text}</p>
      <details className="group mt-2">
        <summary className="inline-flex items-center gap-1 text-sm text-accent-soft">
          <ChevronRight size={14} className="chev transition-transform" aria-hidden /> Check the actual law
        </summary>
        <div className="mt-2 space-y-2">
          {claim.support.map((s, i) => (
            <figure key={i} className="rounded-lg border-l-2 border-accent/60 bg-surface-2/60 px-3 py-2">
              <figcaption className="mb-1 flex flex-wrap items-center gap-2 text-xs text-faint">
                <span className="uppercase tracking-wide">Exact quotation</span>
                {s.source && <SourceTypeBadge type={s.source.sourceType} />}
                <span className="font-medium text-muted">{s.source?.citationLabel}</span>
                {s.pinpoint !== s.source?.citationLabel.replace(/^N\.Y\. (Correct|Exec)\. Law /, "") && <span>· {s.pinpoint}</span>}
              </figcaption>
              <blockquote className="font-serif text-[0.92rem] italic leading-relaxed text-ink/90">“{s.quote}”</blockquote>
              {s.source && (
                <ExternalLink href={s.source.canonicalUrl} className="mt-1 inline-block text-xs">
                  Open official source
                </ExternalLink>
              )}
            </figure>
          ))}
        </div>
      </details>
    </li>
  );
}

export function VerifyPanel({ sources, answers }: { sources: LegalSource[]; answers: RuleAnswer[] }) {
  const pinpoints = new Map<string, Set<string>>();
  for (const a of answers) for (const c of a.claims) for (const s of c.support) if (s.source) pinpoints.set(s.source.id, (pinpoints.get(s.source.id) ?? new Set()).add(s.pinpoint));
  const couldNot = [...new Set(answers.flatMap((a) => a.couldNotVerify))];
  const removed = answers.flatMap((a) => a.removedClaims);
  return (
    <Card aria-labelledby="verify-title" className="border-accent/30 bg-gradient-to-b from-accent/[0.06] to-surface">
      <h2 id="verify-title" className="flex items-center gap-2 text-base font-semibold text-ink">
        <ShieldCheck size={18} className="text-accent-soft" aria-hidden /> Verify this answer
      </h2>
      <p className="mt-1 text-sm text-muted">Every statement above is tied to the exact words of an official source. Open the source and read it yourself.</p>
      <ul className="mt-4 space-y-3">
        {sources.map((s) => (
          <li key={s.id} className="rounded-xl border border-line bg-midnight/40 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <SourceTypeBadge type={s.sourceType} />
              <ReviewBadge status={s.reviewStatus} />
            </div>
            <p className="mt-2 font-medium text-ink">{s.title}</p>
            <p className="text-xs text-faint">{s.publisher}</p>
            <p className="mt-1 text-sm text-muted">Sections used: {[...(pinpoints.get(s.id) ?? [])].join("; ")}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-faint">
              <dt>Text captured</dt>
              <dd className="text-muted">{s.capturedAt}</dd>
              {s.officialRevisionDate && (
                <>
                  <dt>Official revision shown</dt>
                  <dd className="text-muted">{s.officialRevisionDate}</dd>
                </>
              )}
              {s.effectiveNote && (
                <>
                  <dt>Currency note</dt>
                  <dd className="text-muted">{s.effectiveNote}</dd>
                </>
              )}
              <dt>Version</dt>
              <dd className="break-all font-mono text-[0.65rem] text-muted">{s.versionId}</dd>
            </dl>
            <a href={s.canonicalUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-accent/40 px-3 text-sm font-medium text-accent-soft hover:bg-accent/10">
              Open official source <ExternalIcon size={14} aria-hidden />
              <span className="sr-only"> (opens {new URL(s.canonicalUrl).hostname} in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      {(couldNot.length > 0 || removed.length > 0) && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-ink">What we could not verify</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
            {couldNot.map((c) => (
              <li key={c}>{c}</li>
            ))}
            {removed.map((c) => (
              <li key={c.id}>A statement was removed because the proof check could not match it to source text.</li>
            ))}
          </ul>
        </div>
      )}

      <details className="mt-4">
        <summary className="inline-flex items-center gap-1 text-sm font-medium text-accent-soft">
          <ChevronRight size={14} className="chev transition-transform" aria-hidden /> How we reached this answer
        </summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>We used the job location and stage you gave us. New York City rules are never applied to jobs outside NYC.</li>
          <li>We matched your question to curated rule records written from official New York and federal sources.</li>
          <li>A proof check compared every statement with the captured official text. A statement that couldn&apos;t be matched word for word was removed. If an important one failed, we withheld the whole answer.</li>
          <li>No AI model writes these answers from memory. The wording is pre-written and checked, and a lawyer still needs to review it.</li>
        </ol>
      </details>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <LegalInfoNotice className="max-w-md" />
        <ReportErrorButton context={answers.map((a) => a.ruleKey).join(",")} />
      </div>
    </Card>
  );
}

export function RuleAnswerView({ answer, showFullHeader = true }: { answer: RuleAnswer; showFullHeader?: boolean }) {
  const lawClaims = answer.claims.filter((c) => c.kind !== "exception");
  const exceptions = answer.claims.filter((c) => c.kind === "exception");
  return (
    <Card className="space-y-4">
      {showFullHeader && (
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge tone="ok">Source-supported</Badge>
            {answer.escalate && <Badge tone="warn">Get a legal review</Badge>}
          </div>
          <h2 className="text-lg font-semibold leading-snug text-ink">{answer.title}</h2>
        </div>
      )}
      <Section n={1} title="Short answer">
        <p className="text-ink">{answer.shortAnswer}</p>
      </Section>
      <Section n={2} title="Why this may apply to you">
        <p>{answer.whyItMayApply}</p>
      </Section>
      <Section n={3} title="What the law says">
        <ul className="space-y-2">
          {lawClaims.map((c) => (
            <ClaimItem key={c.id} claim={c} />
          ))}
        </ul>
      </Section>
      <Section n={4} title="Important exceptions and missing facts">
        {exceptions.length > 0 && (
          <ul className="mb-3 space-y-2">
            {exceptions.map((c) => (
              <ClaimItem key={c.id} claim={c} />
            ))}
          </ul>
        )}
        <p className="text-sm font-medium text-ink">What depends on your situation</p>
        <ul className="mb-2 mt-1 list-disc space-y-1 pl-5 text-sm">
          {answer.dependsOn.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <p className="text-sm font-medium text-ink">Questions that could change this answer</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {answer.questionsThatChange.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </Section>
      {answer.scripts.length > 0 && (
        <Section n={5} title="What you could say (optional)">
          <p className="mb-2 text-xs text-faint">Suggestions only. Use your own words, and always be truthful. Whether these fit depends on your facts.</p>
          {answer.scripts.map((s) => (
            <figure key={s.label} className="mb-2 rounded-xl border border-line bg-surface-2/60 p-3">
              <figcaption className="mb-1 text-xs font-medium uppercase tracking-wide text-faint">{s.label}</figcaption>
              <p className="text-ink/95">{s.text}</p>
            </figure>
          ))}
        </Section>
      )}
      <Section n={answer.scripts.length > 0 ? 6 : 5} title="Practical next steps">
        <ul className="list-disc space-y-1 pl-5">
          {answer.nextSteps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </Section>
    </Card>
  );
}
