"use client";

import { useState } from "react";
import { buttonStyles, cx } from "./ui";
import { JOURNAL_STAGES, type Incident, type IncidentInput } from "@/lib/journal";

const field = "mt-1 block min-h-11 w-full rounded-xl border border-line bg-midnight/40 px-3 text-ink placeholder:text-faint focus:border-accent/70 focus:outline-none";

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
          setError("Add what was asked or said, or a note, before saving.");
          return;
        }
        onSave({ ...v, employerName: v.employerName?.trim() || null, jobTitle: v.jobTitle?.trim() || null, occurredAt: v.occurredAt || null });
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-muted">
          Date (optional)
          <input type="date" value={v.occurredAt ?? ""} onChange={(e) => setV({ ...v, occurredAt: e.target.value })} className={field} />
        </label>
        <label className="block text-sm text-muted">
          Stage
          <select value={v.stage} onChange={(e) => setV({ ...v, stage: e.target.value })} className={field}>
            {JOURNAL_STAGES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-muted">
          Employer (optional)
          <input value={v.employerName ?? ""} onChange={(e) => setV({ ...v, employerName: e.target.value })} maxLength={200} className={field} />
        </label>
        <label className="block text-sm text-muted">
          Job title (optional)
          <input value={v.jobTitle ?? ""} onChange={(e) => setV({ ...v, jobTitle: e.target.value })} maxLength={200} className={field} />
        </label>
      </div>
      <label className="block text-sm text-muted">
        What was asked or said
        <textarea value={v.whatWasAsked} onChange={(e) => setV({ ...v, whatWasAsked: e.target.value })} rows={3} maxLength={5000} placeholder="Write it as close to word-for-word as you can." className={cx(field, "py-2")} />
      </label>
      <label className="block text-sm text-muted">
        Notes
        <textarea value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} rows={4} maxLength={10000} placeholder="Who was there, how it was asked (in person, form, email), what you said, any documents you received." className={cx(field, "py-2")} />
      </label>
      <p className="text-xs text-faint">Tip: you don&apos;t need to describe your record here. Focus on what the employer did and said, and when.</p>
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className={buttonStyles.primary}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={buttonStyles.ghost}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
