import { Suspense } from "react";
import { IncidentDetail } from "./incident-detail";

export default function IncidentPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-surface" />}>
      <IncidentDetail />
    </Suspense>
  );
}
