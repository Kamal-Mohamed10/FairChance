"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Breadcrumb, buttonStyles, cx, LegalInfoNotice, PageHeader } from "@/components/ui";
import { SCENARIOS } from "@/lib/interview";

const field = "mt-2 block w-full rounded-[0.25rem] border-2 border-ink bg-page px-3 py-2 text-ink";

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
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Interview practice" }]} />
      <PageHeader title="Interview practice">
        Choose a situation, write how you would respond, then compare it with some suggestions. Your practice answers are not saved.
      </PageHeader>

      <div className="grid gap-10 lg:grid-cols-[18rem_1fr]">
        <nav aria-label="Practice situations">
          <h2 className="text-lg font-bold text-ink">Situations</h2>
          <ul className="mt-2 border-t border-line">
            {SCENARIOS.map((x) => (
              <li key={x.id} className="border-b border-line">
                <button
                  type="button"
                  aria-current={x.id === id ? "true" : undefined}
                  onClick={() => pick(x.id)}
                  className={cx("block w-full border-l-4 px-3 py-3 text-left text-base", x.id === id ? "border-primary bg-primary-lighter font-bold text-primary" : "border-transparent text-ink hover:bg-shade")}
                >
                  {x.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-[44rem]">
          <h2 className="text-2xl font-bold text-ink">{s.title}</h2>
          <dl className="mt-2 flex flex-wrap gap-x-6 text-base">
            <div className="flex gap-2">
              <dt className="font-semibold text-ink">Job location:</dt>
              <dd className="text-body">{s.where === "nyc" ? "New York City" : "Elsewhere in New York State"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-semibold text-ink">Stage:</dt>
              <dd className="text-body">{s.stage}</dd>
            </div>
          </dl>

          <div className="mt-5 border-l-8 border-navy bg-shade px-5 py-4">
            <p className="font-bold text-ink">The employer says:</p>
            <p className="mt-1 font-serif text-xl leading-snug text-ink">&ldquo;{s.employerSays}&rdquo;</p>
          </div>

          <label htmlFor="draft" className="mt-6 block text-lg font-bold text-ink">
            How would you respond?
          </label>
          <span className="block text-base text-muted">Optional. You can also just think it through.</span>
          <textarea id="draft" value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} className={field} />
          {!revealed && (
            <button type="button" onClick={() => setRevealed(true)} className={cx(buttonStyles.primary, "mt-4")}>
              Show suggested responses
            </button>
          )}

          {revealed && (
            <section className="mt-8" aria-labelledby="suggestions">
              <h3 id="suggestions" className="text-xl font-bold text-ink">
                Suggested responses
              </h3>
              <p className="mt-1 text-muted">These are optional starting points, not required wording. Use your own words and always tell the truth. Whether they fit depends on your situation.</p>
              <ol className="mt-4 space-y-4">
                {s.approaches.map((a) => (
                  <li key={a.label} className="border-l-4 border-primary bg-primary-lighter px-4 py-3">
                    <p className="font-bold text-ink">{a.label}</p>
                    <p className="mt-1 text-ink">&ldquo;{a.text}&rdquo;</p>
                    <p className="mt-2 text-base text-body">
                      <span className="font-semibold">Why: </span>
                      {a.note}
                    </p>
                  </li>
                ))}
              </ol>
              <div className="mt-6 border-l-8 border-bad bg-bad-light px-5 py-4">
                <p className="font-bold text-ink">Avoid</p>
                <ul className="mt-1 list-disc space-y-1 pl-6 text-ink">
                  {s.avoid.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/rights/${s.topicSlug}`} className={buttonStyles.secondary}>
                  Read the law for this situation
                </Link>
                <Link href={`/ask?q=${encodeURIComponent(s.askPrompt)}`} className={buttonStyles.ghost}>
                  Ask about this situation
                </Link>
              </div>
            </section>
          )}

          <section className="mt-12 border-t-4 border-navy bg-shade p-5" aria-labelledby="other-q">
            <h2 id="other-q" className="text-xl font-bold text-ink">
              Were you asked something else?
            </h2>
            <p className="mt-1 text-body">Enter what the employer asked. If you can, include where the job is and the stage, for example &ldquo;in Queens, before an offer.&rdquo;</p>
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (custom.trim()) router.push(`/ask?q=${encodeURIComponent(`The employer asked: "${custom.trim()}"`)}`);
              }}
            >
              <label htmlFor="custom" className="block font-bold text-ink">
                The employer&apos;s question
              </label>
              <input id="custom" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={500} className={cx(field, "min-h-11")} />
              <button type="submit" className={cx(buttonStyles.primary, "mt-3")} disabled={!custom.trim()}>
                Check this question
              </button>
            </form>
          </section>
          <LegalInfoNotice className="mt-8" />
        </div>
      </div>
    </div>
  );
}
