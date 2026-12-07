"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Lock, Plus } from "lucide-react";
import { IncidentForm } from "@/components/incident-form";
import { buttonStyles, Card, PageHeader } from "@/components/ui";
import { JOURNAL_STAGES, localJournal, useLocalJournal } from "@/lib/journal";

export default function JournalPage() {
  const items = useLocalJournal();
  const [adding, setAdding] = useState(false);
  const sorted = [...items].sort((a, b) => (b.occurredAt ?? b.createdAt).localeCompare(a.occurredAt ?? a.createdAt));

  return (
    <div>
      <PageHeader eyebrow="Incident Journal" title="Your private record">
        Write down what an employer asked or said, and when. Clear notes help if you later talk to an agency or a lawyer. FairChance doesn&apos;t draw legal conclusions from your entries.
      </PageHeader>

      <p className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-sm text-muted">
        <Lock size={16} className="mt-0.5 shrink-0 text-accent-soft" aria-hidden />
        Entries are stored only on this device, in this browser. They are not sent to FairChance. Clearing your browser data, or deleting them in Profile, erases them.
      </p>

      {adding ? (
        <Card>
          <h2 className="mb-4 font-semibold text-ink">New entry</h2>
          <IncidentForm
            onSave={(v) => {
              localJournal.create(v);
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        </Card>
      ) : (
        <button type="button" className={buttonStyles.primary} onClick={() => setAdding(true)}>
          <Plus size={16} aria-hidden /> New entry
        </button>
      )}

      <ul className="mt-6 space-y-2">
        {sorted.map((i) => (
          <li key={i.id}>
            <Link href={`/journal/${i.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-line-strong">
              <span className="flex-1">
                <span className="text-xs text-faint">
                  {i.occurredAt ?? "No date"} · {JOURNAL_STAGES.find((s) => s.value === i.stage)?.label}
                </span>
                <span className="mt-1 block font-medium text-ink">{i.employerName || "Employer not noted"}</span>
                <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{i.whatWasAsked || i.notes}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-faint" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {sorted.length === 0 && !adding && (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-6 text-center">
          <p className="font-medium text-ink">No entries yet</p>
          <p className="mt-1 text-sm text-muted">When something happens in a hiring conversation or at work, a quick note with the date can make a big difference later.</p>
        </div>
      )}
    </div>
  );
}
