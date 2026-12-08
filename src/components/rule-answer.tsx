import type { CheckedClaim, LegalSource, RuleAnswer } from "@/legal/types";
import { Badge, ExternalLink, LegalInfoNotice, ReviewBadge, SourceTypeBadge } from "./ui";
import { ReportErrorButton } from "./report-error";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h4 className="text-lg font-bold text-ink">{title}</h4>
      <div className="mt-2 text-body">{children}</div>
    </section>
  );
}

const shortPin = (s: CheckedClaim["support"][number]) => s.pinpoint !== s.source?.citationLabel.replace(/^N\.Y\. (Correct|Exec)\. Law /, "");

function ClaimItem({ claim }: { claim: CheckedClaim }) {
  return (
    <li className="border-l-4 border-line-strong py-1 pl-4">
      <p className="text-ink">{claim.text}</p>
      <details className="mt-1">
        <summary className="inline-flex items-center gap-1 text-base text-primary underline underline-offset-2">
          <span className="chev inline-block transition-transform" aria-hidden>
            ▸
          </span>
          Read the exact wording ({claim.support.map((s) => s.source?.citationLabel).filter((v, i, a) => a.indexOf(v) === i).join("; ")})
        </summary>
        <div className="mt-2 space-y-3">
          {claim.support.map((s, i) => (
            <figure key={i} className="border border-line bg-shade p-4">
              <figcaption className="mb-2 flex flex-wrap items-center gap-2 text-base">
                {s.source && <SourceTypeBadge type={s.source.sourceType} />}
                <span className="font-bold text-ink">{s.source?.citationLabel}</span>
                {shortPin(s) && <span className="text-muted">{s.pinpoint}</span>}
              </figcaption>
              <blockquote className="font-serif text-[1.0625rem] leading-relaxed text-ink">&ldquo;{s.quote}&rdquo;</blockquote>
              {s.source && (
                <p className="mt-2 text-base">
                  <ExternalLink href={s.source.canonicalUrl}>Read the full text on the official website</ExternalLink>
                </p>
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
    <section aria-labelledby="verify-title" className="border-2 border-navy">
      <h2 id="verify-title" className="bg-navy px-5 py-3 text-xl font-bold text-white">
        Verify this answer
      </h2>
      <div className="p-5">
        <p className="text-body">Every statement above comes from the official sources below. You can read each one yourself.</p>
        <table className="mt-4 w-full border-collapse text-left text-base">
          <caption className="sr-only">Official sources used in this answer</caption>
          <thead className="hidden sm:table-header-group">
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-4 font-bold">Source</th>
              <th scope="col" className="py-2 pr-4 font-bold">Sections used</th>
              <th scope="col" className="py-2 font-bold">Text captured</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id} className="block border-b border-line py-3 sm:table-row sm:py-0">
                <td className="block py-1 align-top sm:table-cell sm:py-3 sm:pr-4">
                  <span className="flex flex-wrap gap-2">
                    <SourceTypeBadge type={s.sourceType} />
                    <ReviewBadge status={s.reviewStatus} />
                  </span>
                  <span className="mt-2 block font-bold text-ink">{s.title}</span>
                  <span className="block text-muted">{s.publisher}</span>
                  <ExternalLink href={s.canonicalUrl} className="mt-1 inline-block">
                    Open official source
                  </ExternalLink>
                </td>
                <td className="block py-1 align-top text-body sm:table-cell sm:py-3 sm:pr-4">
                  <span className="font-semibold sm:hidden">Sections used: </span>
                  {[...(pinpoints.get(s.id) ?? [])].join("; ")}
                </td>
                <td className="block py-1 align-top text-body sm:table-cell sm:py-3">
                  <span className="font-semibold sm:hidden">Text captured: </span>
                  {s.capturedAt}
                  {s.officialRevisionDate && <span className="block text-muted">Official revision {s.officialRevisionDate}</span>}
                  <span className="mt-1 block break-all font-mono text-[0.75rem] text-muted">{s.versionId}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(couldNot.length > 0 || removed.length > 0) && (
          <div className="mt-6">
            <h3 className="text-lg font-bold text-ink">What we could not verify</h3>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-body">
              {couldNot.map((c) => (
                <li key={c}>{c}</li>
              ))}
              {removed.map((c) => (
                <li key={c.id}>A statement was removed because it could not be matched to the official text.</li>
              ))}
            </ul>
          </div>
        )}

        <details className="mt-6">
          <summary className="inline-flex items-center gap-1 text-lg font-bold text-primary underline underline-offset-2">
            <span className="chev inline-block transition-transform" aria-hidden>
              ▸
            </span>
            How we reached this answer
          </summary>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-body">
            <li>We used the job location and stage you gave us. New York City rules are never applied to jobs outside the city.</li>
            <li>We matched your question to topics written from official New York and federal sources.</li>
            <li>We checked every statement against the official text, word for word. Statements that did not match were removed. If an important one did not match, the whole answer was withheld.</li>
            <li>No AI writes these answers. The wording is prepared in advance and checked. It still needs review by a lawyer.</li>
          </ol>
        </details>

        <div className="mt-6 border-t border-line pt-4">
          <LegalInfoNotice />
          <div className="mt-3">
            <ReportErrorButton context={answers.map((a) => a.ruleKey).join(",")} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function RuleAnswerView({ answer, showFullHeader = true }: { answer: RuleAnswer; showFullHeader?: boolean }) {
  const lawClaims = answer.claims.filter((c) => c.kind !== "exception");
  const exceptions = answer.claims.filter((c) => c.kind === "exception");
  return (
    <article className="border border-line-strong">
      {showFullHeader && (
        <header className="border-b border-line bg-shade px-5 py-4">
          <h3 className="text-xl font-bold leading-snug text-ink">{answer.title}</h3>
          {answer.escalate && (
            <p className="mt-2">
              <Badge tone="warn">We recommend talking to a lawyer about this</Badge>
            </p>
          )}
        </header>
      )}
      <div className="px-5 pb-6">
        <div className="mt-5 border-l-8 border-info bg-info-light px-5 py-4">
          <h4 className="text-lg font-bold text-ink">Short answer</h4>
          <p className="mt-1 text-ink">{answer.shortAnswer}</p>
        </div>

        <Section title="Why this may apply to you">
          <p>{answer.whyItMayApply}</p>
        </Section>

        <Section title="What the law says">
          <ul className="space-y-4">
            {lawClaims.map((c) => (
              <ClaimItem key={c.id} claim={c} />
            ))}
          </ul>
        </Section>

        <Section title="Exceptions and facts that could change this">
          {exceptions.length > 0 && (
            <ul className="mb-5 space-y-4">
              {exceptions.map((c) => (
                <ClaimItem key={c.id} claim={c} />
              ))}
            </ul>
          )}
          <p className="font-bold text-ink">It depends on:</p>
          <ul className="mb-4 mt-1 list-disc space-y-1 pl-6">
            {answer.dependsOn.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="font-bold text-ink">Questions that could change this answer:</p>
          <ul className="mt-1 list-disc space-y-1 pl-6">
            {answer.questionsThatChange.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </Section>

        {answer.scripts.length > 0 && (
          <Section title="What you could say (optional)">
            <p className="mb-3 text-muted">These are suggestions only. Use your own words and always tell the truth. Whether they fit depends on your situation.</p>
            {answer.scripts.map((s) => (
              <figure key={s.label} className="mb-3 border-l-4 border-primary bg-primary-lighter px-4 py-3">
                <figcaption className="font-bold text-ink">{s.label}</figcaption>
                <p className="mt-1 text-ink">{s.text}</p>
              </figure>
            ))}
          </Section>
        )}

        <Section title="What you can do next">
          <ol className="list-decimal space-y-1.5 pl-6">
            {answer.nextSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </Section>
      </div>
    </article>
  );
}
