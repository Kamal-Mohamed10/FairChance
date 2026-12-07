import type { Metadata } from "next";
import { ExternalLink as ExternalIcon } from "lucide-react";
import { Badge, Card, LegalInfoNotice, PageHeader } from "@/components/ui";
import { RESOURCES } from "@/lib/resources";

export const metadata: Metadata = { title: "Get help" };

const GROUPS = ["Government agency", "Legal help", "Records"] as const;

export default function HelpPage() {
  return (
    <div>
      <PageHeader eyebrow="Get help" title="Agencies and free legal help">
        Official agencies and legal aid organizations in New York. FairChance doesn&apos;t file complaints or contact employers for you, and listing an organization doesn&apos;t mean it will take your case.
      </PageHeader>

      <Card className="mb-6 border-warn/30 bg-warn/[0.05]">
        <p className="font-medium text-ink">When to talk to a lawyer soon</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>You received a Fair Chance Notice, or an offer is being withdrawn. Response periods can be short.</li>
          <li>You might lose your current job, or you&apos;ve been suspended.</li>
          <li>The job is licensed, regulated, in law enforcement, federal, remote, or multi-state.</li>
          <li>You&apos;re unsure how your case ended, or whether it was sealed.</li>
        </ul>
      </Card>

      {GROUPS.map((g) => (
        <section key={g} className="mb-6" aria-labelledby={`g-${g}`}>
          <h2 id={`g-${g}`} className="mb-2 text-sm font-semibold uppercase tracking-wide text-faint">
            {g === "Records" ? "Your records" : g === "Legal help" ? "Free legal help" : "Government agencies"}
          </h2>
          <ul className="space-y-2">
            {RESOURCES.filter((r) => r.category === g).map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="block rounded-2xl border border-line bg-surface p-4 hover:border-line-strong">
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-medium text-ink">{r.name}</span>
                    <ExternalIcon size={15} className="mt-1 shrink-0 text-faint" aria-hidden />
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{r.description}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone="accent">{r.jurisdiction}</Badge>
                    {r.topics.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </span>
                  <span className="mt-2 block text-[0.7rem] text-faint">Link checked {r.verifiedAt}</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <LegalInfoNotice />
    </div>
  );
}
