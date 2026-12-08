"use client";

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
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="text-base text-primary underline underline-offset-2 hover:text-primary-dark">
        Report a possible error
      </button>
      {open && (
        <div role="status" className="mt-2 max-w-[36rem] border-l-4 border-line-strong bg-shade px-4 py-3 text-base text-body">
          {url ? (
            <>
              Thank you. Tell us what looks wrong, and please do not include personal details.{" "}
              <a className="text-primary underline" href={`${url}${url.includes("?") ? "&" : "?"}rules=${encodeURIComponent(context)}`} target="_blank" rel="noopener noreferrer">
                Open the report form
              </a>
            </>
          ) : (
            <>Error reporting is not connected yet in this preview. Until it is, please check the official source linked above. Corrections are published on the Official sources page.</>
          )}
        </div>
      )}
    </div>
  );
}
