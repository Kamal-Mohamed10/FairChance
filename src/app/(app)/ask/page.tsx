import type { Metadata } from "next";
import { Suspense } from "react";
import { AskClient } from "./ask-client";

export const metadata: Metadata = { title: "Ask" };

export default function AskPage() {
  return (
    <Suspense fallback={<p className="text-body">Loading…</p>}>
      <AskClient />
    </Suspense>
  );
}
