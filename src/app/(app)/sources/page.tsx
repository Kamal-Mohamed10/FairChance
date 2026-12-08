import type { Metadata } from "next";
import { Breadcrumb, ExternalLink, PageHeader, ReviewBadge, SourceTypeBadge } from "@/components/ui";
import { REGISTER_VERSION, SOURCES } from "@/legal/registry";
import { CORRECTIONS } from "@/legal/corrections";

export const metadata: Metadata = { title: "Official sources and corrections" };

export default function SourcesPage() {
  return (
    <div className="max-w-[56rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Official sources and corrections" }]} />
      <PageHeader title="Official sources and corrections">
        These are the only sources FairChance answers from. The text of each one was copied from the official website, dated, and given a fingerprint so that changes can be detected. Every statement we show is checked against this text, word for word.
      </PageHeader>
      <p className="mb-4 text-base text-muted">Source list version {REGISTER_VERSION}</p>

      <ul className="divide-y divide-line border-y-2 border-ink">
        {SOURCES.map((s) => (
          <li key={s.id} className="py-5">
            <p className="flex flex-wrap gap-2">
              <SourceTypeBadge type={s.sourceType} />
              <ReviewBadge status={s.reviewStatus} />
            </p>
            <h2 className="mt-2 text-xl font-bold text-ink">{s.title}</h2>
            <p className="text-muted">{s.publisher}</p>
            {s.unavailableReason && <p className="mt-2 border-l-4 border-bad pl-3 text-ink">{s.unavailableReason}</p>}
            <dl className="mt-3 grid gap-x-4 gap-y-1 text-base sm:grid-cols-[11rem_1fr]">
              <dt className="font-semibold text-ink">Text captured</dt>
              <dd className="text-body">{s.capturedAt}</dd>
              {s.officialRevisionDate && (
                <>
                  <dt className="font-semibold text-ink">Official revision</dt>
                  <dd className="text-body">{s.officialRevisionDate}</dd>
                </>
              )}
              {s.effectiveNote && (
                <>
                  <dt className="font-semibold text-ink">Note</dt>
                  <dd className="text-body">{s.effectiveNote}</dd>
                </>
              )}
              {s.contentHash && (
                <>
                  <dt className="font-semibold text-ink">Fingerprint (SHA-256)</dt>
                  <dd className="break-all font-mono text-[0.8125rem] text-body">{s.contentHash}</dd>
                </>
              )}
            </dl>
            <p className="mt-3">
              <ExternalLink href={s.canonicalUrl}>Open the official source</ExternalLink>
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 border-b-2 border-ink pb-2 text-2xl font-bold text-ink">Correction log</h2>
      <table className="mt-2 w-full border-collapse text-left">
        <caption className="sr-only">Changes to legal content</caption>
        <thead>
          <tr className="border-b border-line-strong">
            <th scope="col" className="w-32 py-2 pr-4">Date</th>
            <th scope="col" className="py-2">Change</th>
          </tr>
        </thead>
        <tbody>
          {CORRECTIONS.map((c) => (
            <tr key={c.date + c.summary} className="border-b border-line align-top">
              <td className="py-3 pr-4 text-body">{c.date}</td>
              <td className="py-3 text-body">{c.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
