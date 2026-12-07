import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { TOPICS } from "@/legal/topics";
import { RightsList } from "./rights-list";

export const metadata: Metadata = { title: "Know your rights" };

export default function RightsPage() {
  return (
    <div>
      <PageHeader eyebrow="Know your rights" title="Rights library">
        Plain-language explanations backed by official New York sources. Each topic shows its legal scope, the date the source text was captured, and its limits.
      </PageHeader>
      <RightsList topics={TOPICS} />
    </div>
  );
}
