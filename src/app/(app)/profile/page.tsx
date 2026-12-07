"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { buttonStyles, Card, PageHeader } from "@/components/ui";
import { clearContext, JURISDICTION_LABEL, STAGE_LABEL, useUserContext } from "@/lib/context-store";
import { localJournal, useLocalJournal } from "@/lib/journal";
import { RECORD_OPTIONS } from "@/legal/options";

export default function ProfilePage() {
  const [ctx] = useUserContext();
  const journal = useLocalJournal();
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), context: ctx, journal }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fairchance-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader eyebrow="Profile" title="Your situation and your data" />

      <Card>
        <h2 className="font-semibold text-ink">Your situation</h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-faint">Job location</dt>
          <dd className="text-ink">{JURISDICTION_LABEL[ctx.jurisdiction]}</dd>
          <dt className="text-faint">Stage</dt>
          <dd className="text-ink">{STAGE_LABEL[ctx.stage]}</dd>
          <dt className="text-faint">Record category</dt>
          <dd className="text-ink">{RECORD_OPTIONS.find((o) => o.value === ctx.recordType)?.label ?? "Not shared"}</dd>
          <dt className="text-faint">Language</dt>
          <dd className="text-ink">English (more languages planned)</dd>
        </dl>
        <Link href="/onboarding" className={`${buttonStyles.secondary} mt-4`}>
          Update
        </Link>
      </Card>

      <Card className="mt-4">
        <h2 className="font-semibold text-ink">Privacy</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>No account is needed. Your situation and journal are stored only in this browser.</li>
          <li>Questions you ask are processed to produce an answer and are not stored or logged by FairChance.</li>
          <li>No analytics, advertising, or session-replay tools are used.</li>
          <li>Your content is never used to train AI models.</li>
        </ul>
        <Link href="/privacy" className="mt-3 inline-block text-sm text-accent-soft hover:underline">
          Read the privacy notice
        </Link>
      </Card>

      <Card className="mt-4">
        <h2 className="font-semibold text-ink">Export or delete</h2>
        <p className="mt-1 text-sm text-muted">{journal.length} journal entr{journal.length === 1 ? "y" : "ies"} on this device.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={buttonStyles.secondary} onClick={exportData}>
            <Download size={15} aria-hidden /> Export my data
          </button>
          {confirm ? (
            <>
              <button
                type="button"
                className={buttonStyles.danger}
                onClick={() => {
                  localJournal.clear();
                  clearContext();
                  setConfirm(false);
                  setDone(true);
                }}
              >
                Yes, erase everything
              </button>
              <button type="button" className={buttonStyles.ghost} onClick={() => setConfirm(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className={buttonStyles.danger} onClick={() => setConfirm(true)}>
              <Trash2 size={15} aria-hidden /> Delete all my data
            </button>
          )}
        </div>
        {confirm && <p className="mt-2 text-sm text-warn">This permanently erases your saved situation and all journal entries from this device. It can&apos;t be undone.</p>}
        {done && (
          <p role="status" className="mt-2 text-sm text-ok">
            Your data has been erased from this device.
          </p>
        )}
      </Card>
    </div>
  );
}
