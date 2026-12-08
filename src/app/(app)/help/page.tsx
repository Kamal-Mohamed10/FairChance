import type { Metadata } from "next";
import { Alert, Breadcrumb, LegalInfoNotice, PageHeader } from "@/components/ui";
import { RESOURCES } from "@/lib/resources";

export const metadata: Metadata = { title: "Get help" };

const GROUPS = [
  { key: "Government agency", title: "Government agencies" },
  { key: "Legal help", title: "Free legal help" },
  { key: "Records", title: "Your criminal history record" },
] as const;

export default function HelpPage() {
  return (
    <div className="max-w-[52rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Get help" }]} />
      <PageHeader title="Get help">
        Government agencies and legal aid organizations in New York. FairChance does not file complaints or contact employers for you. Being listed here does not mean an organization will take your case.
      </PageHeader>

      <Alert tone="warning" title="Talk to a lawyer soon if:" className="mb-10">
        <ul className="mt-1 list-disc space-y-1 pl-6">
          <li>you received a Fair Chance Notice, or an offer is being withdrawn. Response periods can be short.</li>
          <li>you might lose your current job, or you have been suspended.</li>
          <li>the job is licensed, regulated, in law enforcement, federal, remote, or in more than one state.</li>
          <li>you are not sure how your case ended, or whether it was sealed.</li>
        </ul>
      </Alert>

      {GROUPS.map((g) => (
        <section key={g.key} className="mb-10" aria-labelledby={`g-${g.key}`}>
          <h2 id={`g-${g.key}`} className="border-b-2 border-ink pb-2 text-2xl font-bold text-ink">
            {g.title}
          </h2>
          <ul className="divide-y divide-line">
            {RESOURCES.filter((r) => r.category === g.key).map((r) => (
              <li key={r.url} className="py-5">
                <h3 className="text-xl font-bold">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:text-primary-dark">
                    {r.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </h3>
                <p className="mt-1 text-body">{r.description}</p>
                <dl className="mt-2 flex flex-wrap gap-x-6 text-base text-muted">
                  <div className="flex gap-1">
                    <dt className="font-semibold">Covers:</dt>
                    <dd>{r.jurisdiction}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="font-semibold">Topics:</dt>
                    <dd>{r.topics.join(", ")}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="font-semibold">Link checked:</dt>
                    <dd>{r.verifiedAt}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <LegalInfoNotice />
    </div>
  );
}
