import type { Metadata } from "next";
import ProductNotFound from "@/components/status/ProductNotFound";

export const metadata: Metadata = { title: "No Product Found", robots: { index: false } };

export default function MissingProduct() {
  return <ProductNotFound />;
}
