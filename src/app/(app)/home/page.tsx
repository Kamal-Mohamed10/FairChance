import Link from "next/link";
import type { Metadata } from "next";
import { ContextSummary } from "@/components/context-summary";
import { Breadcrumb, ButtonLink, LegalInfoNotice, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Home" };

const SERVICES = [
  { href: "/ask", title: "Ask a question", body: "Describe what happened. We answer from official sources, or tell you what we could not verify." },
  { href: "/rights", title: "Know your rights", body: "Plain-language topics, filtered by where the job is and your stage in the process." },
  { href: "/interview", title: "Interview practice", body: "Practice respectful, truthful responses to common questions about a record." },
  { href: "/journal", title: "My journal", body: "A private record of what was asked or said, and when. Stored on this device only." },
  { href: "/help", title: "Get help", body: "Government agencies and free legal help in New York." },
];

export default function HomePage() {
  return (
    <div>
      <Breadcrumb items={[{ href: "/", label: "FairChance" }, { label: "Home" }]} />
      <PageHeader title="What do you need to do?" />
      <ContextSummary />

      <div className="mt-8 border-l-8 border-primary bg-primary-lighter p-5">
        <h2 className="text-xl font-bold text-ink">Ask about your situation</h2>
        <p className="mt-1 text-body">For example: &ldquo;The interviewer asked if I have ever been arrested. Can they ask that?&rdquo;</p>
        <ButtonLink href="/ask" className="mt-4">
          Ask a question
        </ButtonLink>
      </div>

      <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {SERVICES.slice(1).map((s) => (
          <li key={s.href} className="border-t-4 border-primary pt-3">
            <Link href={s.href} className="text-xl font-bold text-primary underline underline-offset-2 hover:text-primary-dark">
              {s.title}
            </Link>
            <p className="mt-1 text-body">{s.body}</p>
          </li>
        ))}
      </ul>

      <LegalInfoNotice className="mt-12 max-w-[44rem]" />
    </div>
  );
}
