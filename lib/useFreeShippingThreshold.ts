"use client";

import { useEffect, useState } from "react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

// One fetch per page load, shared by every component that needs the threshold.
let cached: number | null = null;
let inflight: Promise<number> | null = null;

function load(): Promise<number> {
  if (cached !== null) return Promise.resolve(cached);
  if (!inflight) {
    inflight = fetch("/api/shipping-config")
      .then((r) => r.json())
      .then((d) => {
        const n = Number(d?.data?.freeShippingThreshold);
        cached = d?.success && Number.isFinite(n) && n >= 0 ? n : FREE_SHIPPING_THRESHOLD;
        return cached;
      })
      .catch(() => {
        inflight = null;
        return FREE_SHIPPING_THRESHOLD;
      });
  }
  return inflight;
}

/** The admin's free-shipping threshold in PKR (0 = free shipping off). Starts at the default until loaded. */
export function useFreeShippingThreshold(): number {
  const [v, setV] = useState<number>(cached ?? FREE_SHIPPING_THRESHOLD);
  useEffect(() => {
    let off = false;
    load().then((n) => {
      if (!off) setV(n);
    });
    return () => {
      off = true;
    };
  }, []);
  return v;
}
