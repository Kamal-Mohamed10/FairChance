import type { Metadata } from "next";
import { Breadcrumb, PageHeader } from "@/components/ui";
import { TOPICS } from "@/legal/topics";
import { RightsList } from "./rights-list";

export const metadata: Metadata = { title: "Know your rights" };

export default function RightsPage() {
  return (
    <div>
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Know your rights" }]} />
      <PageHeader title="Know your rights">
        Plain-language explanations based on official New York sources. Each topic shows where it applies, when the official text was captured, and what it does not cover.
      </PageHeader>
      <RightsList topics={TOPICS} />
    </div>
  );
}
