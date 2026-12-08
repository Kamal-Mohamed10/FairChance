import Link from "next/link";
import { ButtonLink, LegalInfoNotice } from "@/components/ui";

const TASKS = [
  { href: "/ask", title: "Ask a question about your situation", body: "Describe what an employer asked or did. You get a plain-language answer with the official law quoted beside it, or a clear statement that we could not verify one." },
  { href: "/rights", title: "Read about your rights", body: "14 topics, including interview questions, conditional offers, dismissed and sealed cases, background checks, and current employees." },
  { href: "/interview", title: "Practice for an interview", body: "Common questions about a record, with optional, truthful ways to respond." },
  { href: "/journal", title: "Keep a record of what happened", body: "A private journal stored only on your device." },
  { href: "/help", title: "Find an agency or free legal help", body: "The NYC Commission on Human Rights, the NYS Division of Human Rights, and legal aid organizations." },
];

export default function Landing() {
  return (
    <div>
      <section className="-mt-8 mb-10 ml-[calc(50%-50vw)] w-screen border-b border-line bg-primary-lighter py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h1 className="max-w-[40rem] text-[2.25rem] font-bold leading-tight text-ink sm:text-[2.75rem]">Employment rights for New Yorkers with a criminal record</h1>
          <p className="mt-4 max-w-[40rem] text-xl leading-relaxed text-body">
            Find out what an employer in New York may ask about your record, what it must consider, and what you can do next. Every answer shows the official law it is based on.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/onboarding" className="px-6 py-3.5 text-lg">
              Start now
            </ButtonLink>
            <ButtonLink href="/rights" variant="secondary" className="px-6 py-3.5 text-lg">
              Browse topics
            </ButtonLink>
          </div>
          <p className="mt-4 text-base text-muted">Takes about 2 minutes. No account. We never ask for your name, Social Security number, or case details.</p>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
        <div>
          <h2 className="text-2xl font-bold text-ink">What you can do here</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {TASKS.map((t) => (
              <li key={t.href} className="py-4">
                <Link href={t.href} className="text-xl font-bold text-primary underline underline-offset-2 hover:text-primary-dark">
                  {t.title}
                </Link>
                <p className="mt-1 text-body">{t.body}</p>
              </li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-ink">How we check our answers</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-6 text-body marker:font-bold marker:text-ink">
            <li>We use only official sources: New York State law, New York City Commission on Human Rights guidance and rules, and federal guidance on background checks.</li>
            <li>Every statement we show is matched, word for word, against the official text. If it does not match, we do not show it.</li>
            <li>We ask where the job is and what stage you are at, because the rules in New York City are different from the rest of the state.</li>
            <li>When we cannot verify something, we tell you, and point you to someone who can help.</li>
          </ol>
          <p className="mt-4">
            <Link href="/sources">See the full list of official sources</Link>
          </p>
        </div>

        <aside className="space-y-6">
          <div className="border-t-4 border-navy bg-shade p-5">
            <h2 className="text-lg font-bold text-ink">Before you start</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-body">
              <li>This is legal information, not legal advice.</li>
              <li>It covers jobs located in New York City and New York State.</li>
              <li>FairChance is not a government website or a law firm.</li>
            </ul>
          </div>
          <div className="border-t-4 border-navy bg-shade p-5">
            <h2 className="text-lg font-bold text-ink">Our approach</h2>
            <p className="mt-2 text-body">Your past is part of your story. It does not define your worth. New York law requires many employers to consider the whole person, including time passed and rehabilitation.</p>
          </div>
        </aside>
      </div>

      <LegalInfoNotice className="mt-12 max-w-[44rem]" />
    </div>
  );
}
