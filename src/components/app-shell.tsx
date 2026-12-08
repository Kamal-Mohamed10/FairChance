"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { cx } from "./ui";

const NAV = [
  { href: "/home", label: "Home" },
  { href: "/ask", label: "Ask a question" },
  { href: "/rights", label: "Know your rights" },
  { href: "/interview", label: "Interview practice" },
  { href: "/journal", label: "My journal" },
  { href: "/help", label: "Get help" },
];

type IsActive = (href: string) => boolean;
const NONE_ACTIVE: IsActive = () => false;

/** Reads the URL for the active link. Must sit under <Suspense>. */
function Live({ render }: { render: (active: IsActive) => ReactNode }) {
  const pathname = usePathname();
  return render((href) => pathname === href || pathname.startsWith(href + "/"));
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-3">
      <svg aria-hidden width="36" height="36" viewBox="0 0 36 36" className="shrink-0">
        <rect width="36" height="36" fill="#162e51" />
        <path d="M10 26V10h14v3.5H14v3h8.5V20H14v6z" fill="#fff" />
        <rect x="24" y="22" width="4" height="4" fill="#ffbe2e" />
      </svg>
      <span className="leading-tight">
        <span className="block text-[1.35rem] font-bold text-ink">FairChance</span>
        <span className="block text-sm text-muted">Employment rights information · New York</span>
      </span>
    </span>
  );
}

/** Identity strip: states plainly that this is not a government site. */
function IdentityStrip() {
  return (
    <div className="bg-shade text-[0.8125rem] text-ink">
      <p className="mx-auto max-w-6xl px-4 py-1.5">
        An independent legal information tool. <strong>Not a government website</strong> and not affiliated with any government agency.
      </p>
    </div>
  );
}

export function PreviewBanner() {
  return (
    <div role="note" className="border-l-8 border-warn bg-warn-light">
      <p className="mx-auto max-w-6xl px-4 py-2 text-[0.9375rem] text-ink">
        <strong>Pilot preview.</strong> Legal content comes from official sources but has not yet been reviewed by a New York employment lawyer.
      </p>
    </div>
  );
}

function NavLinks({ active, onNavigate, mobile }: { active: IsActive; onNavigate?: () => void; mobile?: boolean }) {
  const items = mobile ? [...NAV, { href: "/profile", label: "Privacy and my data" }] : NAV;
  return (
    <ul className={mobile ? "divide-y divide-line border-y border-line" : "flex"}>
      {items.map((n) => {
        const on = active(n.href);
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              onClick={onNavigate}
              aria-current={on ? "page" : undefined}
              className={
                mobile
                  ? cx("block border-l-4 px-4 py-3 text-base", on ? "border-primary font-bold text-primary" : "border-transparent text-ink hover:bg-shade")
                  : cx("block border-b-4 px-4 pb-2.5 pt-3 text-base font-semibold text-white", on ? "border-warn" : "border-transparent hover:border-white/50")
              }
            >
              {n.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header>
      <IdentityStrip />
      <PreviewBanner />
      <div className="border-b border-line bg-page">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" aria-label="FairChance home">
            <Wordmark />
          </Link>
          <Link href="/profile" className="hidden text-base text-primary underline underline-offset-2 hover:text-primary-dark md:block">
            Privacy and my data
          </Link>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" className="rounded-[0.25rem] bg-primary px-4 py-2.5 text-base font-bold text-white md:hidden">
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <nav aria-label="Primary" className="hidden bg-navy md:block">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<NavLinks active={NONE_ACTIVE} />}>
            <Live render={(a) => <NavLinks active={a} />} />
          </Suspense>
        </div>
      </nav>
      {open && (
        <nav id="mobile-nav" aria-label="Primary" className="bg-page md:hidden">
          <Suspense fallback={<NavLinks active={NONE_ACTIVE} mobile onNavigate={close} />}>
            <Live render={(a) => <NavLinks active={a} mobile onNavigate={close} />} />
          </Suspense>
        </nav>
      )}
    </header>
  );
}

const footerLink = "text-ink underline underline-offset-2 hover:text-primary";

function SiteFooter() {
  return (
    <footer className="mt-16">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <a href="#main" className="text-base text-primary underline underline-offset-2">
          Return to top
        </a>
      </div>
      <div className="bg-shade">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
          <div>
            <p className="font-bold text-ink">Information</p>
            <ul className="mt-2 space-y-1.5 text-base">
              <li><Link href="/rights" className={footerLink}>Know your rights</Link></li>
              <li><Link href="/ask" className={footerLink}>Ask a question</Link></li>
              <li><Link href="/interview" className={footerLink}>Interview practice</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-ink">About this tool</p>
            <ul className="mt-2 space-y-1.5 text-base">
              <li><Link href="/sources" className={footerLink}>Official sources and corrections</Link></li>
              <li><Link href="/privacy" className={footerLink}>Privacy notice</Link></li>
              <li><Link href="/profile" className={footerLink}>Export or delete my data</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-ink">Need help now?</p>
            <ul className="mt-2 space-y-1.5 text-base">
              <li><Link href="/help" className={footerLink}>Government agencies and free legal help</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="bg-shade-2">
        <p className="mx-auto max-w-6xl px-4 py-5 text-[0.9375rem] leading-relaxed text-ink">
          <strong>FairChance</strong> is an independent information tool. It is not a government website, a law firm, or a substitute for a lawyer. Information covers jobs located in New York City and New York State.
        </p>
      </div>
    </footer>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
