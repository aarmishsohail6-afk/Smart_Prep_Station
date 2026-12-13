import { Suspense } from "react";
import Catalog from "@/components/catalog/Catalog";

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <Catalog />
    </Suspense>
  );
}
