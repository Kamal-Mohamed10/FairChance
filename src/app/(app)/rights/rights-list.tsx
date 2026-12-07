"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { cx } from "@/components/ui";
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

export function RightsList({ topics }: { topics: RightsTopic[] }) {
  const [ctx] = useUserContext();
  const [loc, setLoc] = useState<"all" | "nyc" | "nys_other" | null>(null);
  const [stage, setStage] = useState("all");
  const location = loc ?? (ctx.jurisdiction === "nyc" || ctx.jurisdiction === "nys_other" ? ctx.jurisdiction : "all");

  const shown = topics.filter((t) => (location === "all" || t.jurisdictions.includes(location)) && (stage === "all" || t.stages.includes(stage as RightsTopic["stages"][number]) || (stage === "current_employee" && t.stages.includes("discipline_termination"))));

  return (
    <div>
      <div className="space-y-3">
        <div role="group" aria-label="Job location" className="flex flex-wrap gap-2">
          {[
            { v: "all", l: "All of New York" },
            { v: "nyc", l: "New York City" },
            { v: "nys_other", l: "Outside NYC" },
          ].map((o) => (
            <button key={o.v} type="button" aria-pressed={location === o.v} onClick={() => setLoc(o.v as typeof location)} className={cx("min-h-10 rounded-full border px-3.5 text-sm", location === o.v ? "border-accent bg-accent/15 text-ink" : "border-line text-muted hover:text-ink")}>
              {o.l}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          Stage
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="min-h-10 rounded-lg border border-line bg-surface px-3 text-ink">
            {STAGE_FILTERS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-4 text-xs text-faint" aria-live="polite">
        {shown.length} topic{shown.length === 1 ? "" : "s"}
      </p>
      <ul className="mt-2 space-y-2">
        {shown.map((t) => (
          <li key={t.slug}>
            <Link href={`/rights/${t.slug}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-line-strong">
              <span className="flex-1">
                <span className="block font-medium leading-snug text-ink">{t.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{t.summary}</span>
                <span className="mt-2 flex gap-1.5">
                  {t.jurisdictions.map((j) => (
                    <span key={j} className="rounded-full border border-line px-2 py-0.5 text-[0.68rem] uppercase tracking-wide text-faint">
                      {j === "nyc" ? "NYC" : "NYS outside NYC"}
                    </span>
                  ))}
                </span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-faint" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-muted">No topics match these filters yet. Try &ldquo;All stages&rdquo;, or ask your question directly.</p>}
    </div>
  );
}
