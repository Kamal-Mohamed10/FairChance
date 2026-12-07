import type { Metadata } from "next";
import { Card, ExternalLink, PageHeader, ReviewBadge, SourceTypeBadge } from "@/components/ui";
import { REGISTER_VERSION, SOURCES } from "@/legal/registry";
import { CORRECTIONS } from "@/legal/corrections";

export const metadata: Metadata = { title: "Sources & corrections" };

export default function SourcesPage() {
  return (
    <div>
      <PageHeader eyebrow="Show our work" title="Official sources and corrections">
        These are the only sources FairChance answers from. Text is captured from the official page, stored with its capture date and a content fingerprint, and checked word for word against every statement we show. Register version {REGISTER_VERSION}.
      </PageHeader>
      <ul className="space-y-3">
        {SOURCES.map((s) => (
          <li key={s.id}>
            <Card>
              <div className="flex flex-wrap gap-2">
                <SourceTypeBadge type={s.sourceType} />
                <ReviewBadge status={s.reviewStatus} />
              </div>
              <h2 className="mt-2 font-medium text-ink">{s.title}</h2>
              <p className="text-sm text-faint">{s.publisher}</p>
              {s.unavailableReason && <p className="mt-2 text-sm text-warn">{s.unavailableReason}</p>}
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                <dt className="text-faint">Captured</dt>
                <dd className="text-muted">{s.capturedAt}</dd>
                {s.officialRevisionDate && (
                  <>
                    <dt className="text-faint">Official revision</dt>
                    <dd className="text-muted">{s.officialRevisionDate}</dd>
                  </>
                )}
                {s.effectiveNote && (
                  <>
                    <dt className="text-faint">Note</dt>
                    <dd className="text-muted">{s.effectiveNote}</dd>
                  </>
                )}
                {s.contentHash && (
                  <>
                    <dt className="text-faint">SHA-256</dt>
                    <dd className="break-all font-mono text-[0.65rem] text-muted">{s.contentHash}</dd>
                  </>
                )}
              </dl>
              <ExternalLink href={s.canonicalUrl} className="mt-3 inline-block text-sm">
                Open official source
              </ExternalLink>
            </Card>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 mt-10 text-lg font-semibold text-ink">Correction log</h2>
      <ol className="space-y-2">
        {CORRECTIONS.map((c) => (
          <li key={c.date + c.summary} className="rounded-2xl border border-line bg-surface p-4 text-sm">
            <p className="text-xs text-faint">{c.date}</p>
            <p className="mt-1 text-ink">{c.summary}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
