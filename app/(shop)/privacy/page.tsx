import type { Metadata } from "next";
import PolicyBook from "@/components/policy/PolicyBook";
import { formatUpdated } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read Smart Prep Station's privacy policy to understand how we collect, use, and protect your personal information.",
};

export default function PrivacyPolicyPage() {
  return <PolicyBook initialSlug="privacy" updated={formatUpdated()} />;
}
