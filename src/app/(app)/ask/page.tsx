import type { Metadata } from "next";
import { Suspense } from "react";
import { AskClient } from "./ask-client";

export const metadata: Metadata = { title: "Ask" };

export default function AskPage() {
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-surface" />}>
      <AskClient />
    </Suspense>
  );
}
