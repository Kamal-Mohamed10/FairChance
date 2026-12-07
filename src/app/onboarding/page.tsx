"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { PreviewBanner, Wordmark } from "@/components/app-shell";
import { buttonStyles, cx, LegalInfoNotice } from "@/components/ui";
import { JURISDICTION_OPTIONS, RECORD_OPTIONS, STAGE_OPTIONS } from "@/legal/options";
import { saveContext, useUserContext } from "@/lib/context-store";
import type { UserContext } from "@/legal/types";

type StepKey = "intro" | "jurisdiction" | "role" | "stage" | "record";
const STEPS: StepKey[] = ["intro", "jurisdiction", "role", "stage", "record"];

function Choice({ name, value, label, checked, onChange }: { name: string; value: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={cx("flex min-h-13 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[0.95rem] transition-colors", checked ? "border-accent bg-accent/10 text-ink" : "border-line bg-surface text-muted hover:border-line-strong")}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="h-4 w-4 accent-[#3b82f6]" />
      {label}
    </label>
  );
}

export default function Onboarding() {
  const router = useRouter();
  const [saved] = useUserContext();
  const [draft, setDraft] = useState<UserContext>(saved);
  const [i, setI] = useState(0);
  const step = STEPS[i];

  const finish = () => {
    saveContext(draft);
    router.push("/home");
  };
  const next = () => (i < STEPS.length - 1 ? setI(i + 1) : finish());

  const roleStages = draft.role === "current_employee" ? STAGE_OPTIONS.filter((o) => ["current_employee", "discipline_termination"].includes(o.value)).concat({ value: "promotion_transfer", label: "Seeking a promotion or transfer" }) : STAGE_OPTIONS.filter((o) => !["current_employee", "discipline_termination"].includes(o.value));

  return (
    <div className="flex min-h-dvh flex-col">
      <PreviewBanner />
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-5 py-5">
        <Wordmark />
        <span className="text-xs text-faint" aria-live="polite">
          Step {i + 1} of {STEPS.length}
        </span>
      </header>
      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-5 pb-10">
        <div className="mb-6 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <div className="h-full bg-accent transition-all" style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} />
        </div>

        {step === "intro" && (
          <section aria-labelledby="h">
            <h1 id="h" className="text-2xl font-semibold tracking-tight text-ink">Before we start</h1>
            <ul className="mt-5 space-y-4 text-[0.95rem] leading-relaxed text-muted">
              <li><strong className="text-ink">FairChance gives legal information, not legal advice.</strong> We are not lawyers and can&apos;t represent you or predict outcomes.</li>
              <li><strong className="text-ink">We cover jobs in New York City and New York State.</strong> Rules differ between NYC and the rest of the state, so we&apos;ll ask where the job is.</li>
              <li><strong className="text-ink">You choose what to share.</strong> Every question can be skipped. We never need your name, Social Security number, case numbers, or the details of any offense.</li>
            </ul>
            <p className="mt-5 flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-sm text-muted">
              <Lock size={16} className="mt-0.5 shrink-0 text-accent-soft" aria-hidden />
              Your answers are saved only in this browser, so the app can tailor answers. You can change or erase them anytime in Profile.
            </p>
          </section>
        )}

        {step === "jurisdiction" && (
          <fieldset>
            <legend className="text-2xl font-semibold tracking-tight text-ink">Where is the job physically located?</legend>
            <p className="mt-2 text-sm text-muted">Where the work happens, not where you live. NYC has extra protections that don&apos;t apply elsewhere in the state.</p>
            <div className="mt-5 space-y-2">
              {JURISDICTION_OPTIONS.map((o) => (
                <Choice key={o.value} name="jurisdiction" value={o.value} label={o.label} checked={draft.jurisdiction === o.value} onChange={() => setDraft({ ...draft, jurisdiction: o.value as UserContext["jurisdiction"] })} />
              ))}
              <Choice name="jurisdiction" value="unknown" label="Not sure yet / skip" checked={draft.jurisdiction === "unknown"} onChange={() => setDraft({ ...draft, jurisdiction: "unknown" })} />
            </div>
            {draft.jurisdiction === "outside_ny" && <p className="mt-3 text-sm text-warn">FairChance&apos;s verified sources cover New York only. We&apos;ll point you to help, but we can&apos;t give source-backed answers for other places.</p>}
          </fieldset>
        )}

        {step === "role" && (
          <fieldset>
            <legend className="text-2xl font-semibold tracking-tight text-ink">Which describes you?</legend>
            <div className="mt-5 space-y-2">
              <Choice name="role" value="job_seeker" label="I'm looking for a job" checked={draft.role === "job_seeker"} onChange={() => setDraft({ ...draft, role: "job_seeker", stage: "unknown" })} />
              <Choice name="role" value="current_employee" label="I currently have a job" checked={draft.role === "current_employee"} onChange={() => setDraft({ ...draft, role: "current_employee", stage: "current_employee" })} />
              <Choice name="role" value="unknown" label="Skip" checked={draft.role === "unknown"} onChange={() => setDraft({ ...draft, role: "unknown" })} />
            </div>
          </fieldset>
        )}

        {step === "stage" && (
          <fieldset>
            <legend className="text-2xl font-semibold tracking-tight text-ink">Where are you in the process?</legend>
            <p className="mt-2 text-sm text-muted">What an employer may ask depends on the stage, especially in NYC.</p>
            <div className="mt-5 space-y-2">
              {roleStages.map((o) => (
                <Choice key={o.value} name="stage" value={o.value} label={o.label} checked={draft.stage === o.value} onChange={() => setDraft({ ...draft, stage: o.value as UserContext["stage"] })} />
              ))}
              <Choice name="stage" value="unknown" label="Not sure / skip" checked={draft.stage === "unknown"} onChange={() => setDraft({ ...draft, stage: "unknown" })} />
            </div>
          </fieldset>
        )}

        {step === "record" && (
          <fieldset>
            <legend className="text-2xl font-semibold tracking-tight text-ink">Optional: what kind of record?</legend>
            <p className="mt-2 text-sm text-muted">Only a general category, never details. New York treats these very differently. You can skip this.</p>
            <div className="mt-5 space-y-2">
              {RECORD_OPTIONS.map((o) => (
                <Choice key={o.value} name="record" value={o.value} label={o.label} checked={draft.recordType === o.value} onChange={() => setDraft({ ...draft, recordType: o.value as UserContext["recordType"] })} />
              ))}
              <Choice name="record" value="prefer_not_to_say" label="Prefer not to say" checked={!draft.recordType || draft.recordType === "prefer_not_to_say"} onChange={() => setDraft({ ...draft, recordType: undefined })} />
            </div>
          </fieldset>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          {i > 0 ? (
            <button type="button" className={buttonStyles.ghost} onClick={() => setI(i - 1)}>
              <ArrowLeft size={16} aria-hidden /> Back
            </button>
          ) : (
            <button type="button" className={buttonStyles.ghost} onClick={finish}>
              Skip setup
            </button>
          )}
          <button type="button" className={buttonStyles.primary} onClick={next}>
            {i === STEPS.length - 1 ? "Finish" : "Continue"} <ArrowRight size={16} aria-hidden />
          </button>
        </div>
        <LegalInfoNotice className="mt-10" />
      </main>
    </div>
  );
}
