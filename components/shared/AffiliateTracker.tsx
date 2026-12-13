"use client";

import { Suspense } from "react";
import { useAffiliateTracker } from "@/hooks/useAffiliateTracker";

function TrackerInner() {
  useAffiliateTracker();
  return null;
}

export default function AffiliateTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}

