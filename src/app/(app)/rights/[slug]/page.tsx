import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RuleAnswerView, VerifyPanel } from "@/components/rule-answer";
import { Alert, Breadcrumb, PageHeader } from "@/components/ui";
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
      <Alert tone="warning" title="Coverage not yet verified">
        <p>We could not verify this topic against approved official text for this location, so we are not showing an explanation.</p>
      </Alert>
    );
  }
  const ids = new Set(answers.flatMap((a) => a.claims.flatMap((c) => c.support.map((s) => s.source?.id))));
  return (
    <div className="space-y-8">
      {answers.map((a) => (
        <RuleAnswerView key={a.ruleKey} answer={a} />
      ))}
      <VerifyPanel answers={answers} sources={SOURCES.filter((s) => ids.has(s.id))} />
    </div>
  );
}

export default function TopicPage({ params }: PageProps<"/rights/[slug]">) {
  return (
    <Suspense fallback={<p className="text-body">Loading…</p>}>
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
    <div className="max-w-[52rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { href: "/rights", label: "Know your rights" }, { label: "Topic" }]} />
      <PageHeader title={topic.title}>
        {topic.summary}
      </PageHeader>
      <JurisdictionView panels={panels} />
      <div className="mt-10 border-t-4 border-navy bg-shade p-5">
        <h2 className="text-lg font-bold text-ink">Have a specific situation?</h2>
        <p className="mt-1 text-body">
          <Link href="/ask">Ask a question</Link> or <Link href="/help">find free legal help</Link>.
        </p>
      </div>
    </div>
  );
}
