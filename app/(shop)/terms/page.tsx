import type { Metadata } from "next";
import PolicyBook from "@/components/policy/PolicyBook";
import { formatUpdated } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Read the terms and conditions for using Smart Prep Station's website and services.",
};

export default function TermsPage() {
  return <PolicyBook initialSlug="terms" updated={formatUpdated()} />;
}
