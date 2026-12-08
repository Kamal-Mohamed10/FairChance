import type { Metadata } from "next";
import { Alert, Breadcrumb, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy notice" };

const SECTIONS = [
  { title: "What we collect", body: "Nothing that identifies you is required. We never ask for your name, Social Security number, date of birth, case or docket numbers, or your full record." },
  { title: "Questions you ask", body: "Your question and the situation you selected are sent to our server only to produce an answer. They are not stored, and the app does not log the text of questions. Our hosting provider may keep standard technical logs, such as the time and IP address of a request, which do not include your question." },
  { title: "Your situation and journal", body: "These are stored only in your web browser on this device. You can download or delete them at any time under “Privacy and my data.” Clearing your browser data also deletes them." },
  { title: "No tracking", body: "We do not use analytics, advertising, or session-recording tools. Your content is never used to train AI models." },
  { title: "Contact", body: "A contact for privacy questions and incident reports will be published before the public pilot." },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-[44rem]">
      <Breadcrumb items={[{ href: "/home", label: "Home" }, { label: "Privacy notice" }]} />
      <PageHeader title="Privacy notice" />
      <Alert tone="warning" title="Draft" className="mb-8">
        <p>This draft describes how the current version works. It must be reviewed and finalized, together with terms of use and a data retention policy, before a public pilot.</p>
      </Alert>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mb-8">
          <h2 className="text-2xl font-bold text-ink">{s.title}</h2>
          <p className="mt-2 text-body">{s.body}</p>
        </section>
      ))}
    </div>
  );
}
