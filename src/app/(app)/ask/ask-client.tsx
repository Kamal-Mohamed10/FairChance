"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { AnswerResultView } from "@/components/answer-result";
import { ContextSummary } from "@/components/context-summary";
import { buttonStyles, PageHeader } from "@/components/ui";
import { useUserContext } from "@/lib/context-store";
import type { AnswerResult, UserContext } from "@/legal/types";

const EXAMPLES = [
  "The interviewer asked if I've ever been arrested. Can they ask that?",
  "I got a conditional offer but they want to withdraw it because of my conviction.",
  "My case was dismissed. Do I have to mention it?",
  "The background check company's report has wrong information.",
  "My employer found out about a pending case. Can they fire me?",
];

type State = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string } | { kind: "done"; result: AnswerResult; asked: string };

export function AskClient() {
  const [ctx, updateCtx] = useUserContext();
  // Allow prefill from Interview Coach: /ask?q=...
  const prefill = useSearchParams().get("q");
  const [question, setQuestion] = useState((prefill ?? "").slice(0, 2000));
  const [state, setState] = useState<State>({ kind: "idle" });
  const resultRef = useRef<HTMLDivElement>(null);

  async function ask(q: string, context: UserContext) {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, context }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setState({ kind: "done", result: data as AnswerResult, asked: q });
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : "We couldn't reach the source check. Please try again." });
    }
  }

  const onClarify = (key: string, value: string) => {
    if (state.kind !== "done") return;
    const patch = { [key]: value } as Partial<UserContext>;
    updateCtx(patch);
    ask(state.asked, { ...ctx, ...patch });
  };

  return (
    <div>
      <PageHeader eyebrow="Ask FairChance" title="What happened?">
        Describe the question or situation in your own words. Leave out names, case numbers, and other identifying details.
      </PageHeader>
      <ContextSummary />

      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (question.trim().length >= 3) ask(question.trim(), ctx);
        }}
      >
        <label htmlFor="q" className="sr-only">
          Your question
        </label>
        <div className="rounded-2xl border border-line bg-surface focus-within:border-accent/70">
          <textarea
            id="q"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
            maxLength={2000}
            placeholder="For example: the employer asked about my record before making an offer…"
            className="block w-full resize-none rounded-2xl bg-transparent px-4 py-3 text-[0.98rem] text-ink placeholder:text-faint focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) (e.currentTarget.form as HTMLFormElement).requestSubmit();
            }}
          />
          <div className="flex items-center justify-between border-t border-line/70 px-3 py-2">
            <span className="text-xs text-faint">Not saved on our servers</span>
            <button type="submit" className={buttonStyles.primary} disabled={state.kind === "loading" || question.trim().length < 3}>
              {state.kind === "loading" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />}
              {state.kind === "loading" ? "Checking sources…" : "Ask"}
            </button>
          </div>
        </div>
      </form>

      {state.kind === "idle" && (
        <div className="mt-6">
          <p className="text-sm text-muted">Try one of these:</p>
          <ul className="mt-2 space-y-2">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button type="button" onClick={() => setQuestion(ex)} className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-left text-sm text-ink hover:border-line-strong">
                  {ex}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">
            Prefer to browse? <Link href="/rights" className="text-accent-soft hover:underline">Know your rights</Link>
          </p>
        </div>
      )}

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="mt-6 focus:outline-none">
        {state.kind === "loading" && (
          <div className="space-y-3" aria-label="Checking official sources">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface" />
            ))}
          </div>
        )}
        {state.kind === "error" && (
          <div role="alert" className="rounded-2xl border border-bad/30 bg-bad/[0.06] p-4 text-sm text-ink">
            <p className="font-medium">The official sources couldn&apos;t be checked</p>
            <p className="mt-1 text-muted">{state.message} We don&apos;t answer from memory when the check fails.</p>
            <button type="button" className={`${buttonStyles.secondary} mt-3`} onClick={() => ask(question.trim(), ctx)}>
              Try again
            </button>
          </div>
        )}
        {state.kind === "done" && <AnswerResultView result={state.result} onClarify={onClarify} />}
      </div>
    </div>
  );
}
