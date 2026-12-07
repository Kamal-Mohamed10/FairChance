import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { LegalSource, SupportStatus } from "@/legal/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ className, ...p }: ComponentProps<"section">) {
  return <section className={cx("rounded-2xl border border-line bg-surface p-5", className)} {...p} />;
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      {eyebrow && <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-accent-soft">{eyebrow}</p>}
      <h1 className="text-[1.65rem] font-semibold leading-tight tracking-tight text-ink sm:text-3xl">{title}</h1>
      {children && <div className="mt-3 text-[0.95rem] leading-relaxed text-muted">{children}</div>}
    </header>
  );
}

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const buttonStyles = {
  primary: cx(buttonBase, "bg-accent text-white hover:bg-accent-strong"),
  secondary: cx(buttonBase, "border border-line-strong bg-surface-2 text-ink hover:border-accent/60"),
  ghost: cx(buttonBase, "text-muted hover:text-ink"),
  danger: cx(buttonBase, "border border-bad/40 text-bad hover:bg-bad/10"),
};

export function ButtonLink({ variant = "primary", className, ...p }: ComponentProps<typeof Link> & { variant?: keyof typeof buttonStyles }) {
  return <Link className={cx(buttonStyles[variant], className)} {...p} />;
}

export function Badge({ tone = "neutral", children, className }: { tone?: "neutral" | "accent" | "ok" | "warn" | "bad"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "border-line-strong text-muted",
    accent: "border-accent/40 bg-accent/10 text-accent-soft",
    ok: "border-ok/30 bg-ok/10 text-ok",
    warn: "border-warn/30 bg-warn/10 text-warn",
    bad: "border-bad/30 bg-bad/10 text-bad",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.7rem] font-medium uppercase tracking-wide", tones[tone], className)}>{children}</span>;
}

const SOURCE_TYPE_LABEL: Record<LegalSource["sourceType"], string> = {
  statute: "Statute",
  regulation: "Regulation",
  official_guidance: "Official guidance",
  secondary: "Secondary explanation",
};

export function SourceTypeBadge({ type }: { type: LegalSource["sourceType"] }) {
  const tone = type === "statute" ? "accent" : type === "regulation" ? "accent" : type === "official_guidance" ? "neutral" : "warn";
  return <Badge tone={tone}>{SOURCE_TYPE_LABEL[type]}</Badge>;
}

export function SupportBadge({ status }: { status: SupportStatus }) {
  if (status === "supported") return <Badge tone="ok">Source-supported</Badge>;
  if (status === "partially_supported") return <Badge tone="warn">Partly supported</Badge>;
  return <Badge tone="bad">Not verified</Badge>;
}

export function ReviewBadge({ status }: { status: LegalSource["reviewStatus"] }) {
  if (status === "approved") return <Badge tone="ok">Lawyer-reviewed</Badge>;
  if (status === "pending_counsel_review") return <Badge tone="warn">Not yet lawyer-reviewed</Badge>;
  if (status === "unavailable") return <Badge tone="bad">Source unavailable</Badge>;
  return <Badge>Retired</Badge>;
}

export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cx("text-accent-soft underline decoration-accent/40 underline-offset-4 hover:decoration-accent-soft", className)}>
      {children}
      <span className="sr-only"> (opens official site in a new tab)</span>
    </a>
  );
}

export function LegalInfoNotice({ className }: { className?: string }) {
  return (
    <p className={cx("text-xs leading-relaxed text-faint", className)}>
      FairChance provides legal information, not legal advice. It is not a law firm and cannot represent you. For advice about your situation, contact a qualified lawyer or a legal aid organization.
    </p>
  );
}
