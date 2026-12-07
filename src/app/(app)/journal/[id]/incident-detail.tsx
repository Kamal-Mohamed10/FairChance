"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { IncidentForm } from "@/components/incident-form";
import { buttonStyles, Card } from "@/components/ui";
import { JOURNAL_STAGES, localJournal, useLocalJournal } from "@/lib/journal";

export function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const items = useLocalJournal();
  const item = items.find((i) => i.id === id);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  return (
    <div>
      <Link href="/journal" className="mb-4 inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={16} aria-hidden /> Journal
      </Link>
      {!item ? (
        <Card>
          <p className="font-medium text-ink">Entry not found on this device</p>
          <p className="mt-1 text-sm text-muted">Journal entries are stored only in the browser where they were written.</p>
        </Card>
      ) : editing ? (
        <Card>
          <h1 className="mb-4 text-lg font-semibold text-ink">Edit entry</h1>
          <IncidentForm
            initial={item}
            submitLabel="Save changes"
            onSave={(v) => {
              localJournal.update(item.id, v);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        </Card>
      ) : (
        <Card>
          <p className="text-xs text-faint">{JOURNAL_STAGES.find((s) => s.value === item.stage)?.label}</p>
          <h1 className="mt-1 text-xl font-semibold text-ink">{item.employerName || "Employer not noted"}</h1>
          {item.jobTitle && <p className="text-sm text-muted">{item.jobTitle}</p>}

          <ol className="mt-5 space-y-4 border-l border-line pl-4">
            <li>
              <p className="text-xs uppercase tracking-wide text-faint">{item.occurredAt ?? "Date not noted"}</p>
              <p className="mt-1 text-sm font-medium text-ink">What was asked or said</p>
              <p className="mt-1 whitespace-pre-wrap text-muted">{item.whatWasAsked || "Not noted"}</p>
            </li>
            {item.notes && (
              <li>
                <p className="text-sm font-medium text-ink">Notes</p>
                <p className="mt-1 whitespace-pre-wrap text-muted">{item.notes}</p>
              </li>
            )}
            <li>
              <p className="text-xs text-faint">
                Written {new Date(item.createdAt).toLocaleString()}
                {item.updatedAt !== item.createdAt && ` · edited ${new Date(item.updatedAt).toLocaleString()}`}
              </p>
            </li>
          </ol>

          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={() => setEditing(true)}>
              <Pencil size={15} aria-hidden /> Edit
            </button>
            {confirming ? (
              <>
                <button
                  type="button"
                  className={buttonStyles.danger}
                  onClick={() => {
                    localJournal.remove(item.id);
                    router.push("/journal");
                  }}
                >
                  Yes, delete permanently
                </button>
                <button type="button" className={buttonStyles.ghost} onClick={() => setConfirming(false)}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" className={buttonStyles.danger} onClick={() => setConfirming(true)}>
                <Trash2 size={15} aria-hidden /> Delete
              </button>
            )}
          </div>
          <p className="mt-4 text-xs text-faint">Want to understand your rights for this situation? <Link href="/ask" className="text-accent-soft hover:underline">Ask FairChance</Link> (your journal entry is not shared).</p>
        </Card>
      )}
    </div>
  );
}
