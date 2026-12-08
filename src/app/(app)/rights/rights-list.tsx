"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserContext } from "@/lib/context-store";
import type { RightsTopic } from "@/legal/topics";

const STAGE_FILTERS = [
  { value: "all", label: "All stages" },
  { value: "application", label: "Applying" },
  { value: "interview", label: "Interview" },
  { value: "conditional_offer", label: "Conditional offer" },
  { value: "post_background_check", label: "Background check" },
  { value: "denied", label: "Denied" },
  { value: "current_employee", label: "Current employee" },
];

const LOCATIONS = [
  { v: "all", l: "All of New York" },
  { v: "nyc", l: "New York City" },
  { v: "nys_other", l: "Elsewhere in New York State" },
] as const;

const select = "mt-1 block min-h-11 w-full rounded-[0.25rem] border-2 border-ink bg-page px-3 text-ink";

export function RightsList({ topics }: { topics: RightsTopic[] }) {
  const [ctx] = useUserContext();
  const [loc, setLoc] = useState<"all" | "nyc" | "nys_other" | null>(null);
  const [stage, setStage] = useState("all");
  const location = loc ?? (ctx.jurisdiction === "nyc" || ctx.jurisdiction === "nys_other" ? ctx.jurisdiction : "all");

  const shown = topics.filter(
    (t) =>
      (location === "all" || t.jurisdictions.includes(location)) &&
      (stage === "all" || t.stages.includes(stage as RightsTopic["stages"][number]) || (stage === "current_employee" && t.stages.includes("discipline_termination"))),
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[16rem_1fr]">
      <form aria-label="Filter topics" className="h-fit border-t-4 border-navy bg-shade p-5" onSubmit={(e) => e.preventDefault()}>
        <h2 className="text-lg font-bold text-ink">Filter topics</h2>
        <label className="mt-4 block font-semibold text-ink">
          Where is the job?
          <select value={location} onChange={(e) => setLoc(e.target.value as typeof location)} className={select}>
            {LOCATIONS.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block font-semibold text-ink">
          Stage
          <select value={stage} onChange={(e) => setStage(e.target.value)} className={select}>
            {STAGE_FILTERS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </form>

      <div>
        <p className="text-base text-muted" aria-live="polite">
          Showing {shown.length} of {topics.length} topics
        </p>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {shown.map((t) => (
            <li key={t.slug} className="py-5">
              <Link href={`/rights/${t.slug}`} className="text-xl font-bold leading-snug text-primary underline underline-offset-2 hover:text-primary-dark">
                {t.title}
              </Link>
              <p className="mt-1 text-body">{t.summary}</p>
              <p className="mt-2 text-base text-muted">
                Applies to: {t.jurisdictions.map((j) => (j === "nyc" ? "New York City" : "elsewhere in New York State")).join(" and ")}
              </p>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <p className="mt-4 text-body">No topics match these filters. Try &ldquo;All stages,&rdquo; or ask your question directly.</p>}
      </div>
    </div>
  );
}
