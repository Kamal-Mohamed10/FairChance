"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { IncidentForm } from "@/components/incident-form";
import { Alert, Breadcrumb, buttonStyles } from "@/components/ui";
import { JOURNAL_STAGES, localJournal, useLocalJournal } from "@/lib/journal";

export function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const items = useLocalJournal();
  const item = items.find((i) => i.id === id);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="max-w-[44rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { href: "/journal", label: "My journal" }, { label: "Entry" }]} />
      {!item ? (
        <Alert tone="warning" title="This entry is not on this device">
          <p>Journal entries are stored only in the web browser where they were written.</p>
        </Alert>
      ) : editing ? (
        <>
          <h1 className="mb-6 text-[2rem] font-bold text-ink">Edit entry</h1>
          <IncidentForm
            initial={item}
            submitLabel="Save changes"
            onSave={(v) => {
              localJournal.update(item.id, v);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        </>
      ) : (
        <>
          <h1 className="text-[2rem] font-bold leading-tight text-ink">{item.employerName || "Employer not noted"}</h1>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {[
              ["Date", item.occurredAt ?? "Not noted"],
              ["Stage", JOURNAL_STAGES.find((s) => s.value === item.stage)?.label ?? ""],
              ["Job title", item.jobTitle || "Not noted"],
              ["What was asked or said", item.whatWasAsked || "Not noted"],
              ["Notes", item.notes || "None"],
            ].map(([k, val]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="font-bold text-ink">{k}</dt>
                <dd className="whitespace-pre-wrap text-body">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-base text-muted">
            Written {new Date(item.createdAt).toLocaleString()}
            {item.updatedAt !== item.createdAt && `. Last changed ${new Date(item.updatedAt).toLocaleString()}`}.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className={buttonStyles.primary} onClick={() => setEditing(true)}>
              Edit entry
            </button>
            {!confirming && (
              <button type="button" className={buttonStyles.secondary} onClick={() => setConfirming(true)}>
                Delete entry
              </button>
            )}
          </div>
          {confirming && (
            <Alert tone="error" title="Delete this entry permanently?" className="mt-6">
              <p>This cannot be undone.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={buttonStyles.danger}
                  onClick={() => {
                    localJournal.remove(item.id);
                    router.push("/journal");
                  }}
                >
                  Yes, delete it
                </button>
                <button type="button" className={buttonStyles.secondary} onClick={() => setConfirming(false)}>
                  No, keep it
                </button>
              </div>
            </Alert>
          )}
        </>
      )}
    </div>
  );
}
