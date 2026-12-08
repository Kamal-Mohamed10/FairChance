"use client";

import Link from "next/link";
import { useState } from "react";
import { IncidentForm } from "@/components/incident-form";
import { Alert, Breadcrumb, buttonStyles, PageHeader } from "@/components/ui";
import { JOURNAL_STAGES, localJournal, useLocalJournal } from "@/lib/journal";

export default function JournalPage() {
  const items = useLocalJournal();
  const [adding, setAdding] = useState(false);
  const sorted = [...items].sort((a, b) => (b.occurredAt ?? b.createdAt).localeCompare(a.occurredAt ?? a.createdAt));

  return (
    <div>
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "My journal" }]} />
      <PageHeader title="My journal">
        Write down what an employer asked or said, and when. Clear notes help if you later contact an agency or a lawyer. FairChance does not draw legal conclusions from your entries.
      </PageHeader>

      <Alert tone="info" title="Stored on this device only" className="mb-8 max-w-[44rem]">
        <p>Entries stay in this web browser and are not sent to FairChance. Clearing your browser data, or deleting them under &ldquo;Privacy and my data,&rdquo; erases them.</p>
      </Alert>

      {adding ? (
        <section aria-labelledby="new-entry" className="border-t-4 border-navy pt-4">
          <h2 id="new-entry" className="mb-6 text-2xl font-bold text-ink">
            New entry
          </h2>
          <IncidentForm
            onSave={(v) => {
              localJournal.create(v);
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        </section>
      ) : (
        <button type="button" className={buttonStyles.primary} onClick={() => setAdding(true)}>
          Add an entry
        </button>
      )}

      {sorted.length > 0 && (
        <table className="mt-10 w-full max-w-[56rem] border-collapse text-left">
          <caption className="mb-2 text-left text-xl font-bold text-ink">Your entries ({sorted.length})</caption>
          <thead className="hidden sm:table-header-group">
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-4">Date</th>
              <th scope="col" className="py-2 pr-4">Employer</th>
              <th scope="col" className="py-2 pr-4">Stage</th>
              <th scope="col" className="py-2">What was asked or said</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((i) => (
              <tr key={i.id} className="block border-b border-line py-3 sm:table-row sm:py-0">
                <td className="block align-top text-body sm:table-cell sm:py-3 sm:pr-4">{i.occurredAt ?? "No date"}</td>
                <td className="block align-top sm:table-cell sm:py-3 sm:pr-4">
                  <Link href={`/journal/${i.id}`} className="font-bold text-primary underline underline-offset-2">
                    {i.employerName || "Employer not noted"}
                  </Link>
                </td>
                <td className="block align-top text-body sm:table-cell sm:py-3 sm:pr-4">{JOURNAL_STAGES.find((s) => s.value === i.stage)?.label}</td>
                <td className="block align-top text-body sm:table-cell sm:py-3">
                  <span className="line-clamp-2">{i.whatWasAsked || i.notes}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {sorted.length === 0 && !adding && (
        <div className="mt-10 max-w-[44rem] border border-line bg-shade p-6">
          <h2 className="text-lg font-bold text-ink">You have no entries yet</h2>
          <p className="mt-1 text-body">When something happens in a hiring conversation or at work, a short note with the date can make a big difference later.</p>
        </div>
      )}
    </div>
  );
}
