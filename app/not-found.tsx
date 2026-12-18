import type { Metadata } from "next";
import ShopShell from "@/components/shop/ShopShell";
import SearchModal from "@/components/layout/SearchModal";
import PageNotFound from "@/components/status/PageNotFound";

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false } };

/** Addresses that match no route at all. Outside the shop layout, so it brings its own header and footer. */
export default function NotFound() {
  return (
    <ShopShell portals={<SearchModal />}>
      <PageNotFound />
    </ShopShell>
  );
}
