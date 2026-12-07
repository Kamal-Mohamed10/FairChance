"use client";

import Link from "next/link";
import { MapPin, Milestone } from "lucide-react";
import { JURISDICTION_LABEL, STAGE_LABEL, useUserContext } from "@/lib/context-store";

export function ContextSummary() {
  const [ctx] = useUserContext();
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-muted">
        <MapPin size={13} aria-hidden /> {JURISDICTION_LABEL[ctx.jurisdiction]}
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-muted">
        <Milestone size={13} aria-hidden /> {STAGE_LABEL[ctx.stage]}
      </span>
      <Link href="/onboarding" className="px-1 text-accent-soft hover:underline">
        Change
      </Link>
    </div>
  );
}
