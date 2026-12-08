"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/components/ui";
import { useUserContext } from "@/lib/context-store";

type J = "nyc" | "nys_other";
const LABEL: Record<J, string> = { nyc: "Job in New York City", nys_other: "Job elsewhere in New York State" };

/** Shows the server-rendered answer for one job location at a time, defaulting to the user's saved location. */
export function JurisdictionView({ panels }: { panels: Partial<Record<J, ReactNode>> }) {
  const [ctx] = useUserContext();
  const available = (Object.keys(panels) as J[]).filter((k) => panels[k]);
  const [picked, setPicked] = useState<J | null>(null);
  const preferred = ctx.jurisdiction === "nyc" || ctx.jurisdiction === "nys_other" ? ctx.jurisdiction : available[0];
  const current = picked ?? (available.includes(preferred) ? preferred : available[0]);

  return (
    <div>
      {available.length > 1 ? (
        <div role="tablist" aria-label="Job location" className="mb-6 flex border-b-2 border-line-strong">
          {available.map((j) => (
            <button
              key={j}
              role="tab"
              type="button"
              aria-selected={current === j}
              onClick={() => setPicked(j)}
              className={cx("-mb-[2px] border-b-4 px-4 py-3 text-left text-base font-bold", current === j ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink")}
            >
              {LABEL[j]}
            </button>
          ))}
        </div>
      ) : (
        <p className="mb-6 border-l-4 border-line-strong pl-3 text-body">This topic applies only to jobs {available[0] === "nyc" ? "in New York City" : "in New York State outside New York City"}.</p>
      )}
      {available.map((j) => (
        <div key={j} role="tabpanel" hidden={current !== j}>
          {panels[j]}
        </div>
      ))}
    </div>
  );
}
