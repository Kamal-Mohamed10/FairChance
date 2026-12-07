import Link from "next/link";
import { ArrowRight, BookOpenCheck, FileSearch, MessageSquareText, NotebookPen } from "lucide-react";
import { PreviewBanner, Wordmark } from "@/components/app-shell";
import { ButtonLink, LegalInfoNotice } from "@/components/ui";

const PILLARS = [
  { icon: MessageSquareText, title: "Ask a question", body: "Get a careful, plain-language answer, and a follow-up question when your facts would change it." },
  { icon: FileSearch, title: "See the actual law", body: "Every answer quotes the official statute or guidance, with the exact section and a link to read it yourself." },
  { icon: BookOpenCheck, title: "Prepare for conversations", body: "Practice what to say in interviews and after an offer. Respectful and truthful." },
  { icon: NotebookPen, title: "Keep a private record", body: "Write down what was asked and when. Your journal stays on your device." },
];

export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PreviewBanner />
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
        <Wordmark />
        <Link href="/home" className="text-sm text-muted hover:text-ink">
          Skip to app
        </Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5">
        <section className="pb-14 pt-10 sm:pt-16">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-accent-soft">New York City · New York State</p>
          <h1 className="max-w-3xl text-[2.2rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-6xl">
            Your past is part of your story. <span className="text-muted">It does not define your worth.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            FairChance helps New Yorkers with criminal records understand their employment rights, with the official law shown beside every answer.
          </p>
          <p className="mt-2 text-lg font-medium text-ink">Know your rights. See the law. Choose your next step.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/onboarding" className="h-12 px-6 text-base">
              Get started <ArrowRight size={18} aria-hidden />
            </ButtonLink>
            <ButtonLink href="/rights" variant="secondary" className="h-12 px-6 text-base">
              Browse your rights
            </ButtonLink>
          </div>
          <p className="mt-4 text-sm text-faint">No account needed. We never ask for your name, Social Security number, or case details.</p>
        </section>

        <section aria-label="What FairChance does" className="grid gap-3 pb-14 sm:grid-cols-2">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface p-5">
              <Icon size={20} className="text-accent-soft" aria-hidden />
              <h2 className="mt-3 font-semibold text-ink">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </section>

        <section className="mb-14 rounded-2xl border border-line bg-gradient-to-br from-surface to-midnight p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Our promise: we show our work</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            You shouldn&apos;t have to trust an answer just because an app gave it. For important legal information, we show the official source, the exact section or guidance, and the facts that could change the answer. If we can&apos;t verify something, we say so. We are not a law firm and can&apos;t replace a lawyer, but we can help you understand the information, prepare your questions, and find the right next step.
          </p>
          <Link href="/sources" className="mt-4 inline-flex items-center gap-1 text-sm text-accent-soft hover:underline">
            See the official sources we use <ArrowRight size={14} aria-hidden />
          </Link>
        </section>
      </main>
      <footer className="mx-auto w-full max-w-5xl border-t border-line px-5 py-6">
        <LegalInfoNotice />
        <nav aria-label="Footer" className="mt-3 flex gap-4 text-xs text-faint">
          <Link href="/privacy" className="hover:text-muted">Privacy</Link>
          <Link href="/sources" className="hover:text-muted">Sources &amp; corrections</Link>
          <Link href="/help" className="hover:text-muted">Get help</Link>
        </nav>
      </footer>
    </div>
  );
}
