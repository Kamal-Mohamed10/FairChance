"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnswerResultView } from "@/components/answer-result";
import { ContextSummary } from "@/components/context-summary";
import { Alert, Breadcrumb, buttonStyles, PageHeader } from "@/components/ui";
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
  // Allow prefill from Interview practice: /ask?q=...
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
      setState({ kind: "error", message: e instanceof Error ? e.message : "We could not reach the source check. Please try again." });
    }
  }

  const onClarify = (key: string, value: string) => {
    if (state.kind !== "done") return;
    const patch = { [key]: value } as Partial<UserContext>;
    updateCtx(patch);
    ask(state.asked, { ...ctx, ...patch });
  };

  return (
    <div className="max-w-[48rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Ask a question" }]} />
      <PageHeader title="Ask a question">Describe what an employer asked or did, in your own words. Leave out names, case numbers, and other details that identify you.</PageHeader>
      <ContextSummary />

      <form
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (question.trim().length >= 3) ask(question.trim(), ctx);
        }}
      >
        <label htmlFor="q" className="block text-lg font-bold text-ink">
          Your question
        </label>
        <p id="q-hint" className="mt-1 text-base text-muted">
          Include where the job is and the stage, if you can. For example: &ldquo;In Queens, before any offer, the interviewer asked…&rdquo;
        </p>
        <textarea
          id="q"
          aria-describedby="q-hint q-privacy"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={5}
          maxLength={2000}
          className="mt-2 block w-full rounded-[0.25rem] border-2 border-ink bg-page px-3 py-2 text-ink"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) (e.currentTarget.form as HTMLFormElement).requestSubmit();
          }}
        />
        <p id="q-privacy" className="mt-2 text-base text-muted">
          Your question is not saved on our servers. {question.length > 1800 && <span>{2000 - question.length} characters left.</span>}
        </p>
        <button type="submit" className={`${buttonStyles.primary} mt-4`} disabled={state.kind === "loading" || question.trim().length < 3}>
          {state.kind === "loading" ? "Checking official sources…" : "Get answer"}
        </button>
      </form>

      {state.kind === "idle" && (
        <div className="mt-10">
          <h2 className="text-xl font-bold text-ink">Common questions</h2>
          <p className="mt-1 text-body">Select one to use it as a starting point.</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button type="button" onClick={() => setQuestion(ex)} className="w-full py-3 text-left text-primary underline underline-offset-2 hover:text-primary-dark">
                  {ex}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-body">
            Prefer to read first? <Link href="/rights">Browse topics in Know your rights</Link>.
          </p>
        </div>
      )}

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="mt-10 focus:outline-none">
        {state.kind === "loading" && <p className="text-lg text-body">Checking your question against the official sources…</p>}
        {state.kind === "error" && (
          <Alert tone="error" title="We could not check the official sources">
            <p>{state.message} We do not answer from memory when the check fails.</p>
            <button type="button" className={`${buttonStyles.secondary} mt-3`} onClick={() => ask(question.trim(), ctx)}>
              Try again
            </button>
          </Alert>
        )}
        {state.kind === "done" && <AnswerResultView result={state.result} onClarify={onClarify} />}
      </div>
    </div>
  );
}
