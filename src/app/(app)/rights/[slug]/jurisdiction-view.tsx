"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/components/ui";
import { useUserContext } from "@/lib/context-store";

type J = "nyc" | "nys_other";

/** Shows the server-rendered answer for one job location at a time, defaulting to the user's saved location. */
export function JurisdictionView({ panels }: { panels: Partial<Record<J, ReactNode>> }) {
  const [ctx] = useUserContext();
  const available = (Object.keys(panels) as J[]).filter((k) => panels[k]);
  const [picked, setPicked] = useState<J | null>(null);
  const preferred = ctx.jurisdiction === "nyc" || ctx.jurisdiction === "nys_other" ? ctx.jurisdiction : available[0];
  const current = picked ?? (available.includes(preferred) ? preferred : available[0]);

  return (
    <div>
      {available.length > 1 && (
        <div role="tablist" aria-label="Job location" className="mb-4 inline-flex rounded-xl border border-line bg-surface p-1">
          {available.map((j) => (
            <button key={j} role="tab" type="button" aria-selected={current === j} onClick={() => setPicked(j)} className={cx("min-h-10 rounded-lg px-4 text-sm", current === j ? "bg-accent text-white" : "text-muted hover:text-ink")}>
              {j === "nyc" ? "Job in NYC" : "Job elsewhere in NYS"}
            </button>
          ))}
        </div>
      )}
      {available.length === 1 && <p className="mb-4 text-sm text-muted">This topic applies to jobs in {available[0] === "nyc" ? "New York City only" : "New York State outside NYC"}.</p>}
      {available.map((j) => (
        <div key={j} role="tabpanel" hidden={current !== j}>
          {panels[j]}
        </div>
      ))}
    </div>
  );
}
