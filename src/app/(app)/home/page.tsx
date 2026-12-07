import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, HelpingHand, MessageSquareText, NotebookPen, Presentation } from "lucide-react";
import { ContextSummary } from "@/components/context-summary";
import { LegalInfoNotice } from "@/components/ui";

export const metadata: Metadata = { title: "Home" };

const ACTIONS = [
  { href: "/ask", icon: MessageSquareText, title: "Ask a question", body: "Describe what happened. We answer from official sources, or tell you what we can't verify." },
  { href: "/rights", icon: BookOpen, title: "Know your rights", body: "Plain-language topics, filtered by job location and stage." },
  { href: "/interview", icon: Presentation, title: "Interview prep", body: "Practice respectful, truthful responses to common questions." },
  { href: "/journal", icon: NotebookPen, title: "My journal", body: "A private record of what was asked or said, and when." },
  { href: "/help", icon: HelpingHand, title: "Get help", body: "Official agencies and free legal help in New York." },
];

export default function HomePage() {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent-soft">Welcome</p>
      <h1 className="mt-2 text-[1.65rem] font-semibold leading-tight tracking-tight text-ink">What would you like to do?</h1>
      <div className="mt-3">
        <ContextSummary />
      </div>

      <Link href="/ask" className="group mt-6 block rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/15 via-surface to-surface p-5">
        <p className="text-sm text-accent-soft">Ask FairChance</p>
        <p className="mt-1 text-lg font-medium text-ink">&ldquo;The interviewer asked if I&apos;ve ever been arrested. Can they do that?&rdquo;</p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm text-muted group-hover:text-ink">
          Ask your own question <ArrowRight size={14} aria-hidden />
        </span>
      </Link>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {ACTIONS.slice(1).map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link href={href} className="flex h-full gap-4 rounded-2xl border border-line bg-surface p-4 hover:border-line-strong">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-accent-soft">
                <Icon size={19} aria-hidden />
              </span>
              <span>
                <span className="block font-medium text-ink">{title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted">{body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed text-muted">
        <span className="font-medium text-ink">A past mistake doesn&apos;t erase your dignity, your abilities, or your future.</span> New York law recognizes rehabilitation and requires many employers to look at the whole person. Knowing the rules helps you choose your next step.
      </p>
      <LegalInfoNotice className="mt-6" />
    </div>
  );
}
