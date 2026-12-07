import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RuleAnswerView, VerifyPanel } from "@/components/rule-answer";
import { Card, PageHeader } from "@/components/ui";
import { ruleAnswerForTopicPage } from "@/legal/engine";
import { SOURCES } from "@/legal/registry";
import { TOPICS, TOPIC_BY_SLUG } from "@/legal/topics";
import type { RuleAnswer } from "@/legal/types";
import { JurisdictionView } from "./jurisdiction-view";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/rights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: TOPIC_BY_SLUG.get(slug)?.title ?? "Topic" };
}

function Panel({ answers }: { answers: RuleAnswer[] }) {
  if (!answers.length) {
    return (
      <Card>
        <p className="font-medium text-ink">Coverage not yet verified</p>
        <p className="mt-1 text-sm text-muted">We couldn&apos;t verify this topic against approved official text for this location, so we&apos;re not showing an explanation.</p>
      </Card>
    );
  }
  const ids = new Set(answers.flatMap((a) => a.claims.flatMap((c) => c.support.map((s) => s.source?.id))));
  return (
    <div className="space-y-4">
      {answers.map((a) => (
        <RuleAnswerView key={a.ruleKey} answer={a} />
      ))}
      <VerifyPanel answers={answers} sources={SOURCES.filter((s) => ids.has(s.id))} />
    </div>
  );
}

export default function TopicPage({ params }: PageProps<"/rights/[slug]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface" />}>
      <TopicBody params={params} />
    </Suspense>
  );
}

async function TopicBody({ params }: { params: PageProps<"/rights/[slug]">["params"] }) {
  const { slug } = await params;
  const topic = TOPIC_BY_SLUG.get(slug);
  if (!topic) notFound();

  const build = (j: "nyc" | "nys_other") => topic.ruleKeys.map((k) => ruleAnswerForTopicPage(k, j)).filter((a): a is RuleAnswer => !!a);
  const panels: Partial<Record<"nyc" | "nys_other", React.ReactNode>> = {};
  for (const j of topic.jurisdictions) panels[j] = <Panel answers={build(j)} />;

  return (
    <div>
      <Link href="/rights" className="mb-4 inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={16} aria-hidden /> All topics
      </Link>
      <PageHeader eyebrow="Know your rights" title={topic.title}>
        {topic.summary}
      </PageHeader>
      <JurisdictionView panels={panels} />
      <p className="mt-6 text-sm text-muted">
        Have a specific situation? <Link href="/ask" className="text-accent-soft hover:underline">Ask FairChance</Link> or <Link href="/help" className="text-accent-soft hover:underline">find free legal help</Link>.
      </p>
    </div>
  );
}
