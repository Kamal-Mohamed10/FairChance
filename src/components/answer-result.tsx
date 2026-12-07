import { AlertTriangle, Info, Scale, ShieldAlert } from "lucide-react";
import type { AnswerResult, Notice } from "@/legal/types";
import { RuleAnswerView, VerifyPanel } from "./rule-answer";
import { Badge, Card, LegalInfoNotice } from "./ui";

const STATUS_BADGE: Record<AnswerResult["status"], { tone: "ok" | "warn" | "bad" | "neutral"; label: string }> = {
  source_supported: { tone: "ok", label: "Source-supported" },
  source_supported_pending_review: { tone: "ok", label: "Source-supported · not yet lawyer-reviewed" },
  needs_more_facts: { tone: "warn", label: "Needs more facts" },
  not_verified: { tone: "bad", label: "Not verified" },
  out_of_scope: { tone: "neutral", label: "Outside our coverage" },
};

function NoticeCard({ n }: { n: Notice }) {
  const Icon = n.kind === "escalate" ? ShieldAlert : n.kind === "policy" ? Scale : n.kind === "deadline" ? AlertTriangle : Info;
  const tone = n.kind === "escalate" || n.kind === "deadline" ? "border-warn/30 bg-warn/[0.05]" : "border-line bg-surface";
  return (
    <div role="note" className={`flex gap-3 rounded-2xl border p-4 ${tone}`}>
      <Icon size={18} className={n.kind === "escalate" || n.kind === "deadline" ? "mt-0.5 shrink-0 text-warn" : "mt-0.5 shrink-0 text-accent-soft"} aria-hidden />
      <div>
        <p className="font-medium text-ink">{n.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{n.body}</p>
      </div>
    </div>
  );
}

export function AnswerResultView({ result, onClarify }: { result: AnswerResult; onClarify?: (key: string, value: string) => void }) {
  const badge = STATUS_BADGE[result.status];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>

      {result.clarifications.map((c) => (
        <Card key={c.key} className="border-accent/30">
          <p className="font-medium text-ink">{c.question}</p>
          <p className="mt-1 text-sm text-muted">{c.why}</p>
          {onClarify && (
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={c.question}>
              {c.options.map((o) => (
                <button key={o.value} type="button" onClick={() => onClarify(c.key, o.value)} className="min-h-10 rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-left text-sm text-ink hover:border-accent">
                  {o.label}
                </button>
              ))}
            </div>
          )}
          {result.answers.length > 0 && <p className="mt-3 text-xs text-faint">Below is general information that may apply. Answering will narrow it.</p>}
        </Card>
      ))}

      {result.notices.map((n) => (
        <NoticeCard key={n.title} n={n} />
      ))}

      {result.answers.length === 0 && result.status !== "needs_more_facts" && (
        <Card>
          <p className="font-medium text-ink">{result.headline}</p>
          <p className="mt-1 text-sm text-muted">We only answer when we can point to official law or guidance. We won&apos;t guess.</p>
        </Card>
      )}

      {result.answers.map((a) => (
        <RuleAnswerView key={a.ruleKey} answer={a} />
      ))}

      {result.answers.length > 0 && <VerifyPanel sources={result.sources} answers={result.answers} />}
      <LegalInfoNotice />
    </div>
  );
}
