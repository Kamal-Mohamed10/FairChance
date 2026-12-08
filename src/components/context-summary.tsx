"use client";

import Link from "next/link";
import { JURISDICTION_LABEL, STAGE_LABEL, useUserContext } from "@/lib/context-store";

/** Shows the situation the answers are tailored to, with a link to change it. */
export function ContextSummary() {
  const [ctx] = useUserContext();
  return (
    <div className="border border-line bg-shade px-4 py-3">
      <dl className="flex flex-wrap gap-x-8 gap-y-1 text-base">
        <div className="flex gap-2">
          <dt className="font-semibold text-ink">Job location:</dt>
          <dd className="text-body">{JURISDICTION_LABEL[ctx.jurisdiction]}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold text-ink">Stage:</dt>
          <dd className="text-body">{STAGE_LABEL[ctx.stage]}</dd>
        </div>
        <Link href="/onboarding" className="text-primary underline underline-offset-2 hover:text-primary-dark">
          Change<span className="sr-only"> your situation</span>
        </Link>
      </dl>
    </div>
  );
}
