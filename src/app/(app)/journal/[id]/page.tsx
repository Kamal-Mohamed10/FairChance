import { Suspense } from "react";
import { IncidentDetail } from "./incident-detail";

export default function IncidentPage() {
  return (
    <Suspense fallback={<p className="text-body">Loading…</p>}>
      <IncidentDetail />
    </Suspense>
  );
}
