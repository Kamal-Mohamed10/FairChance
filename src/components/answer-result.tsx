import type { AnswerResult, Notice } from "@/legal/types";
import { RuleAnswerView, VerifyPanel } from "./rule-answer";
import { Alert, Badge, LegalInfoNotice } from "./ui";

const STATUS: Record<AnswerResult["status"], { tone: "ok" | "warn" | "bad" | "neutral"; label: string }> = {
  source_supported: { tone: "ok", label: "Matches official sources" },
  source_supported_pending_review: { tone: "ok", label: "Matches official sources · not yet reviewed by a lawyer" },
  needs_more_facts: { tone: "warn", label: "We need more information" },
  not_verified: { tone: "bad", label: "Not verified" },
  out_of_scope: { tone: "neutral", label: "Outside what we cover" },
};

function NoticeBox({ n }: { n: Notice }) {
  const tone = n.kind === "escalate" || n.kind === "deadline" ? "warning" : "info";
  return (
    <Alert tone={tone} title={n.title}>
      <p>{n.body}</p>
    </Alert>
  );
}

export function AnswerResultView({ result, onClarify }: { result: AnswerResult; onClarify?: (key: string, value: string) => void }) {
  const status = STATUS[result.status];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-ink pb-3">
        <h2 className="text-2xl font-bold text-ink">Answer</h2>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>

      {result.clarifications.map((c) => (
        <fieldset key={c.key} className="border-l-8 border-primary bg-primary-lighter px-5 py-4">
          <legend className="sr-only">{c.question}</legend>
          <p className="text-lg font-bold text-ink" aria-hidden>
            {c.question}
          </p>
          <p className="mt-1 text-body">{c.why}</p>
          {onClarify && (
            <ul className="mt-3 space-y-2">
              {c.options.map((o) => (
                <li key={o.value}>
                  <button type="button" onClick={() => onClarify(c.key, o.value)} className="w-full rounded-[0.25rem] border-2 border-line-strong bg-page px-4 py-2.5 text-left text-ink hover:border-primary">
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {result.answers.length > 0 && <p className="mt-3 text-base text-muted">General information that may apply is shown below. Answering will narrow it down.</p>}
        </fieldset>
      ))}

      {result.notices.map((n) => (
        <NoticeBox key={n.title} n={n} />
      ))}

      {result.answers.length === 0 && result.status !== "needs_more_facts" && (
        <Alert tone="warning" title={result.headline}>
          <p>We only answer when we can point to official law or guidance. We will not guess.</p>
        </Alert>
      )}

      {result.answers.map((a) => (
        <RuleAnswerView key={a.ruleKey} answer={a} />
      ))}

      {result.answers.length > 0 && <VerifyPanel sources={result.sources} answers={result.answers} />}
      <LegalInfoNotice />
    </div>
  );
}
