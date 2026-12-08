"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert, Breadcrumb, buttonStyles, PageHeader } from "@/components/ui";
import { clearContext, JURISDICTION_LABEL, STAGE_LABEL, useUserContext } from "@/lib/context-store";
import { localJournal, useLocalJournal } from "@/lib/journal";
import { RECORD_OPTIONS } from "@/legal/options";

const h2 = "border-b-2 border-ink pb-2 text-2xl font-bold text-ink";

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
    <div className="max-w-[44rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Privacy and my data" }]} />
      <PageHeader title="Privacy and my data" />

      <section aria-labelledby="situation">
        <h2 id="situation" className={h2}>
          Your situation
        </h2>
        <dl className="divide-y divide-line border-b border-line">
          {[
            ["Job location", JURISDICTION_LABEL[ctx.jurisdiction]],
            ["Stage", STAGE_LABEL[ctx.stage]],
            ["Type of record", RECORD_OPTIONS.find((o) => o.value === ctx.recordType)?.label ?? "Not shared"],
            ["Language", "English (more languages are planned)"],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr_auto]">
              <dt className="font-bold text-ink">{k}</dt>
              <dd className="text-body">{v}</dd>
              {k !== "Language" && (
                <dd>
                  <Link href="/onboarding" className="text-primary underline underline-offset-2">
                    Change<span className="sr-only"> {k.toLowerCase()}</span>
                  </Link>
                </dd>
              )}
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="privacy" className="mt-12">
        <h2 id="privacy" className={h2}>
          How your information is handled
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-body">
          <li>You do not need an account. Your situation and journal are stored only in this web browser.</li>
          <li>Questions you ask are used to produce an answer and are not stored or logged by FairChance.</li>
          <li>We do not use analytics, advertising, or session-recording tools.</li>
          <li>Your content is never used to train AI models.</li>
        </ul>
        <p className="mt-4">
          <Link href="/privacy">Read the full privacy notice</Link>
        </p>
      </section>

      <section aria-labelledby="data" className="mt-12">
        <h2 id="data" className={h2}>
          Download or delete your data
        </h2>
        <p className="mt-4 text-body">
          There {journal.length === 1 ? "is 1 journal entry" : `are ${journal.length} journal entries`} on this device.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className={buttonStyles.secondary} onClick={exportData}>
            Download my data
          </button>
          {!confirm && (
            <button type="button" className={buttonStyles.danger} onClick={() => setConfirm(true)}>
              Delete all my data
            </button>
          )}
        </div>
        {confirm && (
          <Alert tone="error" title="Delete all your data from this device?" className="mt-6">
            <p>This permanently erases your saved situation and all journal entries. It cannot be undone.</p>
            <div className="mt-3 flex flex-wrap gap-3">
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
                Yes, delete everything
              </button>
              <button type="button" className={buttonStyles.secondary} onClick={() => setConfirm(false)}>
                Cancel
              </button>
            </div>
          </Alert>
        )}
        {done && (
          <Alert tone="success" title="Your data has been deleted from this device." className="mt-6" />
        )}
      </section>
    </div>
  );
}
