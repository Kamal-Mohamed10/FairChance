import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { LegalSource, SupportStatus } from "@/legal/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** A plain bordered box. */
export function Card({ className, ...p }: ComponentProps<"section">) {
  return <section className={cx("border border-line bg-page p-5 sm:p-6", className)} {...p} />;
}

/** Light-blue summary box with a left rule, for key takeaways. */
export function SummaryBox({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx("border-l-8 border-info bg-info-light px-5 py-4", className)}>
      {title && <h2 className="mb-1 text-lg font-bold text-ink">{title}</h2>}
      <div className="text-ink">{children}</div>
    </div>
  );
}

const ALERT_TONES = {
  info: "border-info bg-info-light",
  warning: "border-warn bg-warn-light",
  success: "border-ok bg-ok-light",
  error: "border-bad bg-bad-light",
};

/** USWDS-style alert: thick left border, tinted background, bold heading. */
export function Alert({ tone = "info", title, children, className, slim }: { tone?: keyof typeof ALERT_TONES; title?: string; children?: ReactNode; className?: string; slim?: boolean }) {
  return (
    <div role={tone === "error" ? "alert" : "note"} className={cx("border-l-8", slim ? "px-4 py-2" : "px-5 py-4", ALERT_TONES[tone], className)}>
      {title && <p className="font-bold text-ink">{title}</p>}
      {children && <div className={cx("text-ink", title && "mt-1")}>{children}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      {eyebrow && <p className="mb-1 text-base font-semibold text-muted">{eyebrow}</p>}
      <h1 className="text-[2rem] font-bold leading-tight text-ink sm:text-[2.5rem]">{title}</h1>
      {children && <div className="mt-4 max-w-[44rem] text-xl leading-relaxed text-body">{children}</div>}
    </header>
  );
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-base">
      <ol className="flex flex-wrap items-center gap-1 text-muted">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>›</span>}
            {it.href ? (
              <Link href={it.href} className="text-primary underline underline-offset-2 hover:text-primary-dark">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[0.25rem] px-5 py-2.5 text-base font-bold leading-none no-underline disabled:cursor-not-allowed disabled:bg-shade-2 disabled:text-muted disabled:shadow-none";
export const buttonStyles = {
  primary: cx(buttonBase, "bg-primary text-white hover:bg-primary-dark active:bg-navy"),
  secondary: cx(buttonBase, "bg-page text-primary shadow-[inset_0_0_0_2px_var(--color-primary)] hover:text-primary-dark hover:shadow-[inset_0_0_0_2px_var(--color-primary-dark)]"),
  ghost: "inline-flex min-h-11 items-center text-base font-semibold text-primary underline underline-offset-2 hover:text-primary-dark",
  danger: cx(buttonBase, "bg-bad text-white hover:bg-[#b50909]"),
};

export function ButtonLink({ variant = "primary", className, ...p }: ComponentProps<typeof Link> & { variant?: keyof typeof buttonStyles }) {
  return <Link className={cx(buttonStyles[variant], className)} {...p} />;
}

/** Small square tag. */
export function Badge({ tone = "neutral", children, className }: { tone?: "neutral" | "accent" | "ok" | "warn" | "bad"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-shade-2 text-ink",
    accent: "bg-primary-dark text-white",
    ok: "bg-ok-dark text-white",
    warn: "bg-warn text-ink",
    bad: "bg-bad text-white",
  };
  return <span className={cx("inline-block rounded-[2px] px-2 py-0.5 text-[0.8125rem] font-semibold leading-snug", tones[tone], className)}>{children}</span>;
}

const SOURCE_TYPE_LABEL: Record<LegalSource["sourceType"], string> = {
  statute: "Statute",
  regulation: "Regulation",
  official_guidance: "Official guidance",
  secondary: "Secondary explanation",
};

export function SourceTypeBadge({ type }: { type: LegalSource["sourceType"] }) {
  return <Badge tone={type === "secondary" ? "warn" : type === "official_guidance" ? "neutral" : "accent"}>{SOURCE_TYPE_LABEL[type]}</Badge>;
}

export function SupportBadge({ status }: { status: SupportStatus }) {
  if (status === "supported") return <Badge tone="ok">Matches official text</Badge>;
  if (status === "partially_supported") return <Badge tone="warn">Partly supported</Badge>;
  return <Badge tone="bad">Not verified</Badge>;
}

export function ReviewBadge({ status }: { status: LegalSource["reviewStatus"] }) {
  if (status === "approved") return <Badge tone="ok">Reviewed by a lawyer</Badge>;
  if (status === "pending_counsel_review") return <Badge tone="warn">Not yet reviewed by a lawyer</Badge>;
  if (status === "unavailable") return <Badge tone="bad">Source unavailable</Badge>;
  return <Badge>Retired</Badge>;
}

export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cx("text-primary underline underline-offset-2 hover:text-primary-dark", className)}>
      {children}
      <span className="sr-only"> (opens an official website in a new tab)</span>
    </a>
  );
}

export function LegalInfoNotice({ className }: { className?: string }) {
  return (
    <p className={cx("text-base leading-relaxed text-muted", className)}>
      FairChance provides legal information, not legal advice. It is not a law firm or a government agency and cannot represent you. For advice about your situation, contact a qualified lawyer or a legal aid organization.
    </p>
  );
}
