"use client";

import { Flag } from "lucide-react";
import { useState } from "react";

/**
 * "Report a possible error". If NEXT_PUBLIC_ERROR_REPORT_URL is configured (e.g. a
 * feedback form), we link to it with only the rule keys, never the user's question.
 */
export function ReportErrorButton({ context }: { context: string }) {
  const [open, setOpen] = useState(false);
  const url = process.env.NEXT_PUBLIC_ERROR_REPORT_URL;
  return (
    <div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm text-muted hover:text-ink">
        <Flag size={14} aria-hidden /> Report a possible error
      </button>
      {open && (
        <div role="status" className="mt-2 max-w-sm rounded-xl border border-line bg-surface-2 p-3 text-sm text-muted">
          {url ? (
            <>
              Thank you. Tell us what looks wrong. Please don&apos;t include personal details.{" "}
              <a className="text-accent-soft underline" href={`${url}${url.includes("?") ? "&" : "?"}rules=${encodeURIComponent(context)}`} target="_blank" rel="noopener noreferrer">
                Open the report form
              </a>
            </>
          ) : (
            <>Error reporting isn&apos;t connected yet in this preview. Until it is, please check the official source linked above. Corrections will be published in the correction log.</>
          )}
        </div>
      )}
    </div>
  );
}
