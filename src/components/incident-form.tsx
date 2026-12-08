"use client";

import { useState } from "react";
import { Alert, buttonStyles } from "./ui";
import { JOURNAL_STAGES, type Incident, type IncidentInput } from "@/lib/journal";

const field = "mt-1 block min-h-11 w-full rounded-[0.25rem] border-2 border-ink bg-page px-3 py-2 text-ink";
const label = "block font-bold text-ink";
const hint = "block text-base font-normal text-muted";

export function IncidentForm({ initial, onSave, onCancel, submitLabel = "Save entry" }: { initial?: Incident; onSave: (v: IncidentInput) => void; onCancel?: () => void; submitLabel?: string }) {
  const [v, setV] = useState<IncidentInput>({
    occurredAt: initial?.occurredAt ?? new Date().toISOString().slice(0, 10),
    employerName: initial?.employerName ?? "",
    jobTitle: initial?.jobTitle ?? "",
    stage: initial?.stage ?? "interview",
    whatWasAsked: initial?.whatWasAsked ?? "",
    notes: initial?.notes ?? "",
  });
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.whatWasAsked.trim() && !v.notes.trim()) {
          setError("Enter what was asked or said, or add a note, before saving.");
          return;
        }
        onSave({ ...v, employerName: v.employerName?.trim() || null, jobTitle: v.jobTitle?.trim() || null, occurredAt: v.occurredAt || null });
      }}
      className="max-w-[40rem] space-y-6"
    >
      {error && (
        <Alert tone="error" title="There is a problem">
          <p>{error}</p>
        </Alert>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <label className={label}>
          Date <span className={hint}>Optional</span>
          <input type="date" value={v.occurredAt ?? ""} onChange={(e) => setV({ ...v, occurredAt: e.target.value })} className={field} />
        </label>
        <label className={label}>
          Stage
          <span className={hint}>Where you were in the process</span>
          <select value={v.stage} onChange={(e) => setV({ ...v, stage: e.target.value })} className={field}>
            {JOURNAL_STAGES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Employer <span className={hint}>Optional</span>
          <input value={v.employerName ?? ""} onChange={(e) => setV({ ...v, employerName: e.target.value })} maxLength={200} className={field} />
        </label>
        <label className={label}>
          Job title <span className={hint}>Optional</span>
          <input value={v.jobTitle ?? ""} onChange={(e) => setV({ ...v, jobTitle: e.target.value })} maxLength={200} className={field} />
        </label>
      </div>
      <label className={label}>
        What was asked or said
        <span className={hint}>Write it as close to word for word as you can.</span>
        <textarea value={v.whatWasAsked} onChange={(e) => setV({ ...v, whatWasAsked: e.target.value })} rows={3} maxLength={5000} className={field} />
      </label>
      <label className={label}>
        Notes
        <span className={hint}>Who was there, how it was asked (in person, on a form, by email), what you said, and any documents you received.</span>
        <textarea value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} rows={4} maxLength={10000} className={field} />
      </label>
      <p className="text-base text-muted">You do not need to describe your record here. Focus on what the employer did and said, and when.</p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={buttonStyles.primary}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={buttonStyles.secondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
