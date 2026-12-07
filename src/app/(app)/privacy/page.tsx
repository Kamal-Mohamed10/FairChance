import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div>
      <PageHeader eyebrow="Privacy" title="Privacy notice (pilot draft)">
        This draft describes how the current version works. It must be reviewed and finalized, along with terms of use and a retention policy, before any public pilot.
      </PageHeader>
      <Card className="space-y-4 text-[0.95rem] leading-relaxed text-muted">
        <section>
          <h2 className="font-semibold text-ink">What we collect</h2>
          <p className="mt-1">Nothing that identifies you is required. We never ask for your name, Social Security number, date of birth, case or docket numbers, or your full record.</p>
        </section>
        <section>
          <h2 className="font-semibold text-ink">Questions you ask</h2>
          <p className="mt-1">Your question and your selected situation are sent to our server only to produce an answer. They are not stored, and the app does not log question text. Our hosting provider may keep standard technical request logs (such as time and IP address) that do not include your question.</p>
        </section>
        <section>
          <h2 className="font-semibold text-ink">Your situation and journal</h2>
          <p className="mt-1">These are stored only in your browser on this device. You can export or erase them at any time in Profile. If you clear your browser data, they are erased.</p>
        </section>
        <section>
          <h2 className="font-semibold text-ink">No tracking</h2>
          <p className="mt-1">No analytics, advertising, or session-replay tools. Your content is never used to train AI models.</p>
        </section>
        <section>
          <h2 className="font-semibold text-ink">Contact</h2>
          <p className="mt-1">A privacy and incident-reporting contact will be published before the public pilot.</p>
        </section>
      </Card>
    </div>
  );
}
