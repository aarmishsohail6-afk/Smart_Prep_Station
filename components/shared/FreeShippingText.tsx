"use client";

import { useFreeShippingThreshold } from "@/lib/useFreeShippingThreshold";
import { formatThreshold } from "@/lib/free-shipping";

/**
 * Text that mentions the free-shipping amount, kept in sync with the admin setting.
 * `template` uses {amount}; `fallback` is shown (or nothing) when free shipping is off.
 */
export default function FreeShippingText({
  template,
  fallback = "",
  amountFormat = formatThreshold,
}: {
  template: string;
  fallback?: string;
  amountFormat?: (n: number) => string;
}) {
  const t = useFreeShippingThreshold();
  if (t <= 0) return <>{fallback}</>;
  return <>{template.replace("{amount}", amountFormat(t))}</>;
}
