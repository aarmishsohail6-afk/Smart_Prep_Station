import type { Metadata } from "next";
import PolicyBook from "@/components/policy/PolicyBook";
import { formatUpdated } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description: "Read the Return and Refund Policy for Smart Prep Station.",
};

export default function RefundPolicyPage() {
  return <PolicyBook initialSlug="returns" updated={formatUpdated()} />;
}
