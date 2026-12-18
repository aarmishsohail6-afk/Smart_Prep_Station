import type { Metadata } from "next";
import PageNotFound from "@/components/status/PageNotFound";

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false } };

/** notFound() from inside the shop (e.g. an unknown category). Header and footer come from the shop layout. */
export default function ShopNotFound() {
  return <PageNotFound />;
}
