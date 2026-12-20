import type { Metadata } from "next";
import PolicyBook from "@/components/policy/PolicyBook";
import { formatUpdated } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Shipping & Service Policy",
  description: "Read the Shipping and Service Policy for Smart Prep Station.",
};

export default function ShippingPolicyPage() {
  return <PolicyBook initialSlug="shipping" updated={formatUpdated()} />;
}
