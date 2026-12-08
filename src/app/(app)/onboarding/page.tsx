"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, buttonStyles, cx, LegalInfoNotice } from "@/components/ui";
import { JURISDICTION_OPTIONS, RECORD_OPTIONS, STAGE_OPTIONS } from "@/legal/options";
import { saveContext, useUserContext } from "@/lib/context-store";
import type { UserContext } from "@/legal/types";

type StepKey = "intro" | "jurisdiction" | "role" | "stage" | "record";
const STEPS: { key: StepKey; label: string }[] = [
  { key: "intro", label: "Before you start" },
  { key: "jurisdiction", label: "Job location" },
  { key: "role", label: "Your situation" },
  { key: "stage", label: "Hiring stage" },
  { key: "record", label: "Type of record" },
];

function Choice({ name, value, label, hint, checked, onChange }: { name: string; value: string; label: string; hint?: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={cx("flex cursor-pointer gap-3 rounded-[0.25rem] border-2 px-4 py-3", checked ? "border-primary bg-primary-lighter" : "border-line-strong bg-page hover:border-primary")}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="mt-1 h-5 w-5 shrink-0 accent-[#005ea2]" />
      <span>
        <span className="block text-ink">{label}</span>
        {hint && <span className="block text-base text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function StepIndicator({ i }: { i: number }) {
  return (
    <div className="mb-8" aria-label={`Step ${i + 1} of ${STEPS.length}`}>
      <ol className="flex gap-1" aria-hidden>
        {STEPS.map((s, n) => (
          <li key={s.key} className={cx("h-2 flex-1", n < i ? "bg-navy" : n === i ? "bg-primary" : "bg-shade-2")} />
        ))}
      </ol>
      <p className="mt-3 text-lg">
        <span className="mr-2 inline-grid h-8 w-8 place-items-center rounded-full bg-primary font-bold text-white">{i + 1}</span>
        <span className="font-bold text-ink">{STEPS[i].label}</span>
        <span className="ml-2 text-muted">of {STEPS.length} steps</span>
      </p>
    </div>
  );
}

const legend = "text-[1.75rem] font-bold leading-tight text-ink";

export default function Onboarding() {
  const router = useRouter();
  const [saved] = useUserContext();
  const [draft, setDraft] = useState<UserContext>(saved);
  const [i, setI] = useState(0);
  const step = STEPS[i].key;

  const finish = () => {
    saveContext(draft);
    router.push("/home");
  };
  const next = () => (i < STEPS.length - 1 ? setI(i + 1) : finish());

  const roleStages =
    draft.role === "current_employee"
      ? STAGE_OPTIONS.filter((o) => ["current_employee", "discipline_termination"].includes(o.value)).concat({ value: "promotion_transfer", label: "Seeking a promotion or transfer" })
      : STAGE_OPTIONS.filter((o) => !["current_employee", "discipline_termination"].includes(o.value));

  return (
    <div className="max-w-[40rem]">
      <StepIndicator i={i} />

      {step === "intro" && (
        <section aria-labelledby="h">
          <h1 id="h" className={legend}>Before you start</h1>
          <p className="mt-4 text-xl text-body">We will ask up to four short questions so we can show the rules that apply to you. You can skip any question.</p>
          <ul className="mt-6 list-disc space-y-3 pl-6 text-body">
            <li><strong className="text-ink">This is legal information, not legal advice.</strong> FairChance is not a law firm or a government agency and cannot represent you or predict outcomes.</li>
            <li><strong className="text-ink">It covers jobs in New York City and New York State.</strong> The rules in New York City differ from the rest of the state.</li>
            <li><strong className="text-ink">You decide what to share.</strong> We never need your name, Social Security number, case numbers, or details of any offense.</li>
          </ul>
          <Alert tone="info" className="mt-6">
            Your answers are saved only in this web browser. You can change or erase them at any time under &ldquo;Privacy and my data.&rdquo;
          </Alert>
        </section>
      )}

      {step === "jurisdiction" && (
        <fieldset>
          <legend className={legend}>Where is the job located?</legend>
          <p className="mt-3 text-body">Choose where the work takes place, not where you live.</p>
          <div className="mt-6 space-y-3">
            {JURISDICTION_OPTIONS.map((o) => (
              <Choice key={o.value} name="jurisdiction" value={o.value} label={o.label} checked={draft.jurisdiction === o.value} onChange={() => setDraft({ ...draft, jurisdiction: o.value as UserContext["jurisdiction"] })} />
            ))}
            <Choice name="jurisdiction" value="unknown" label="I'm not sure" checked={draft.jurisdiction === "unknown"} onChange={() => setDraft({ ...draft, jurisdiction: "unknown" })} />
          </div>
          {draft.jurisdiction === "outside_ny" && (
            <Alert tone="warning" className="mt-4">
              FairChance only covers jobs in New York. We can point you to help, but we cannot give answers for other places.
            </Alert>
          )}
        </fieldset>
      )}

      {step === "role" && (
        <fieldset>
          <legend className={legend}>Which describes you?</legend>
          <div className="mt-6 space-y-3">
            <Choice name="role" value="job_seeker" label="I am looking for a job" checked={draft.role === "job_seeker"} onChange={() => setDraft({ ...draft, role: "job_seeker", stage: "unknown" })} />
            <Choice name="role" value="current_employee" label="I currently have a job" checked={draft.role === "current_employee"} onChange={() => setDraft({ ...draft, role: "current_employee", stage: "current_employee" })} />
            <Choice name="role" value="unknown" label="I'd rather not say" checked={draft.role === "unknown"} onChange={() => setDraft({ ...draft, role: "unknown" })} />
          </div>
        </fieldset>
      )}

      {step === "stage" && (
        <fieldset>
          <legend className={legend}>Where are you in the process?</legend>
          <p className="mt-3 text-body">What an employer may ask can depend on this, especially in New York City.</p>
          <div className="mt-6 space-y-3">
            {roleStages.map((o) => (
              <Choice key={o.value} name="stage" value={o.value} label={o.label} checked={draft.stage === o.value} onChange={() => setDraft({ ...draft, stage: o.value as UserContext["stage"] })} />
            ))}
            <Choice name="stage" value="unknown" label="I'm not sure" checked={draft.stage === "unknown"} onChange={() => setDraft({ ...draft, stage: "unknown" })} />
          </div>
        </fieldset>
      )}

      {step === "record" && (
        <fieldset>
          <legend className={legend}>What kind of record is involved? (optional)</legend>
          <p className="mt-3 text-body">Choose a general category only. Do not include details. New York law treats these very differently.</p>
          <div className="mt-6 space-y-3">
            {RECORD_OPTIONS.map((o) => (
              <Choice key={o.value} name="record" value={o.value} label={o.label} checked={draft.recordType === o.value} onChange={() => setDraft({ ...draft, recordType: o.value as UserContext["recordType"] })} />
            ))}
            <Choice name="record" value="prefer_not_to_say" label="I'd rather not say" checked={!draft.recordType || draft.recordType === "prefer_not_to_say"} onChange={() => setDraft({ ...draft, recordType: undefined })} />
          </div>
        </fieldset>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-6">
        {i > 0 && (
          <button type="button" className={buttonStyles.secondary} onClick={() => setI(i - 1)}>
            Back
          </button>
        )}
        <button type="button" className={buttonStyles.primary} onClick={next}>
          {i === STEPS.length - 1 ? "Save and continue" : "Continue"}
        </button>
        <button type="button" className={buttonStyles.ghost} onClick={finish}>
          Skip the rest
        </button>
      </div>
      <LegalInfoNotice className="mt-10" />
    </div>
  );
}
