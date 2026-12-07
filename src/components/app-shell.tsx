"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, HelpingHand, Home, MessageSquareText, NotebookPen, UserRound } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { cx } from "./ui";

const NAV = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/ask", label: "Ask", icon: MessageSquareText },
  { href: "/rights", label: "Rights", icon: BookOpen },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/help", label: "Help", icon: HelpingHand },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2 font-semibold tracking-tight text-ink", className)}>
      <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-accent/15 ring-1 ring-accent/40">
        <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
      </span>
      FairChance
    </span>
  );
}

export function PreviewBanner() {
  return (
    <div role="note" className="border-b border-warn/20 bg-warn/[0.06] px-4 py-2 text-center text-[0.72rem] leading-snug text-warn/90">
      Pilot preview. Legal content is drawn from official sources but has not yet been reviewed by a New York employment lawyer.
    </div>
  );
}

type IsActive = (href: string) => boolean;
const NONE_ACTIVE: IsActive = () => false;

/** Renders a nav piece with the active state from the URL. Must sit under <Suspense>. */
function Live({ render }: { render: (active: IsActive) => ReactNode }) {
  const pathname = usePathname();
  return render((href) => pathname === href || pathname.startsWith(href + "/"));
}

function TopNav({ active }: { active: IsActive }) {
  return (
    <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cx("rounded-lg px-3 py-2 text-sm", active(n.href) ? "bg-surface-2 text-ink" : "text-muted hover:text-ink")}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

function ProfileLink({ active }: { active: IsActive }) {
  return (
    <Link href="/profile" aria-label="Profile and privacy" aria-current={active("/profile") ? "page" : undefined} className={cx("grid h-10 w-10 place-items-center rounded-full border", active("/profile") ? "border-accent/60 text-ink" : "border-line text-muted hover:text-ink")}>
      <UserRound size={18} aria-hidden />
    </Link>
  );
}

function BottomNav({ active }: { active: IsActive }) {
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-midnight/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {NAV.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={active(href) ? "page" : undefined} className={cx("flex min-h-14 flex-col items-center justify-center gap-1 text-[0.68rem]", active(href) ? "text-accent-soft" : "text-faint hover:text-muted")}>
              <Icon size={20} aria-hidden strokeWidth={active(href) ? 2.2 : 1.8} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Navigation reads the current URL, so it streams in under Suspense with a static fallback. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PreviewBanner />
      <header className="sticky top-0 z-30 border-b border-line/70 bg-midnight/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/home" aria-label="FairChance home">
            <Wordmark />
          </Link>
          <Suspense fallback={<TopNav active={NONE_ACTIVE} />}>
            <Live render={(a) => <TopNav active={a} />} />
          </Suspense>
          <Suspense fallback={<ProfileLink active={NONE_ACTIVE} />}>
            <Live render={(a) => <ProfileLink active={a} />} />
          </Suspense>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 md:pb-16">
        {children}
      </main>

      <Suspense fallback={<BottomNav active={NONE_ACTIVE} />}>
        <Live render={(a) => <BottomNav active={a} />} />
      </Suspense>
    </div>
  );
}
