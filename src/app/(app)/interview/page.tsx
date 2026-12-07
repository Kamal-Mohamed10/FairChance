"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, MessageCircleQuestion, XCircle } from "lucide-react";
import { Badge, buttonStyles, Card, cx, LegalInfoNotice, PageHeader } from "@/components/ui";
import { SCENARIOS } from "@/lib/interview";

export default function InterviewPage() {
  const router = useRouter();
  const [id, setId] = useState(SCENARIOS[0].id);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [custom, setCustom] = useState("");
  const s = SCENARIOS.find((x) => x.id === id)!;

  const pick = (next: string) => {
    setId(next);
    setDraft("");
    setRevealed(false);
  };

  return (
    <div>
      <PageHeader eyebrow="Interview Coach" title="Practice the conversation">
        Pick a scenario, try your own response, then compare it with some suggestions. Practice answers stay on this screen and aren&apos;t saved.
      </PageHeader>

      <div role="tablist" aria-label="Scenarios" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {SCENARIOS.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === id} type="button" onClick={() => pick(x.id)} className={cx("min-h-10 shrink-0 rounded-full border px-3.5 text-sm", x.id === id ? "border-accent bg-accent/15 text-ink" : "border-line text-muted hover:text-ink")}>
            {x.title}
          </button>
        ))}
      </div>

      <Card className="mt-4" role="tabpanel">
        <div className="flex flex-wrap gap-2">
          <Badge tone="accent">{s.where === "nyc" ? "Job in NYC" : "Job elsewhere in NYS"}</Badge>
          <Badge>{s.stage}</Badge>
        </div>
        <p className="mt-4 text-xs uppercase tracking-wide text-faint">The employer says</p>
        <blockquote className="mt-1 rounded-xl border-l-2 border-accent/60 bg-surface-2/60 px-4 py-3 text-lg leading-snug text-ink">&ldquo;{s.employerSays}&rdquo;</blockquote>

        <label htmlFor="draft" className="mt-5 block text-sm font-medium text-ink">
          How would you respond?
        </label>
        <textarea id="draft" value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} placeholder="Type your response, or just think it through…" className="mt-2 block w-full rounded-xl border border-line bg-midnight/40 px-3 py-2 text-ink placeholder:text-faint focus:border-accent/70 focus:outline-none" />
        <button type="button" onClick={() => setRevealed(true)} className={cx(buttonStyles.secondary, "mt-3")} aria-expanded={revealed}>
          <Eye size={16} aria-hidden /> Show suggestions
        </button>

        {revealed && (
          <div className="mt-5 space-y-3" aria-live="polite">
            <p className="text-xs text-faint">These are optional starting points, not required wording. Use your own words and always be truthful. Whether they fit depends on your facts.</p>
            {s.approaches.map((a) => (
              <figure key={a.label} className="rounded-xl border border-line bg-surface-2/60 p-4">
                <figcaption className="text-xs font-medium uppercase tracking-wide text-accent-soft">{a.label}</figcaption>
                <p className="mt-2 text-ink">{a.text}</p>
                <p className="mt-2 text-sm text-muted">{a.note}</p>
              </figure>
            ))}
            <div className="rounded-xl border border-line p-4">
              <p className="text-sm font-medium text-ink">Avoid</p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted">
                {s.avoid.map((x) => (
                  <li key={x} className="flex gap-2">
                    <XCircle size={15} className="mt-0.5 shrink-0 text-bad/80" aria-hidden /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/rights/${s.topicSlug}`} className={buttonStyles.secondary}>
                See the law for this <ArrowRight size={15} aria-hidden />
              </Link>
              <Link href={`/ask?q=${encodeURIComponent(s.askPrompt)}`} className={buttonStyles.ghost}>
                Ask about this scenario
              </Link>
            </div>
          </div>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="flex items-center gap-2 font-semibold text-ink">
          <MessageCircleQuestion size={18} className="text-accent-soft" aria-hidden /> Got a different question from an employer?
        </h2>
        <p className="mt-1 text-sm text-muted">Enter what they asked, and include where the job is and the stage (for example: &ldquo;in Queens, before an offer&rdquo;). We&apos;ll check it against the official sources.</p>
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) router.push(`/ask?q=${encodeURIComponent(`The employer asked: "${custom.trim()}"`)}`);
          }}
        >
          <label htmlFor="custom" className="sr-only">
            The employer&apos;s question
          </label>
          <input id="custom" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={500} placeholder="e.g. Do you have any pending cases?" className="block min-h-11 w-full rounded-xl border border-line bg-midnight/40 px-3 text-ink placeholder:text-faint focus:border-accent/70 focus:outline-none" />
          <button type="submit" className={cx(buttonStyles.primary, "mt-3")} disabled={!custom.trim()}>
            Check this question
          </button>
        </form>
      </Card>
      <LegalInfoNotice className="mt-6" />
    </div>
  );
}
