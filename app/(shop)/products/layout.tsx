import type { Metadata } from "next";
import { buildTitle, buildDescription, buildCanonical, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: buildTitle("All Products"),
  description: buildDescription(
    "Browse all premium study materials, notes, past papers, and resources at Smart Prep Station."
  ),
  alternates: { canonical: buildCanonical("/products") },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: SITE_NAME,
    title: buildTitle("All Products"),
    description: buildDescription(
      "Browse all premium study materials, notes, past papers, and resources at Smart Prep Station."
    ),
    url: buildCanonical("/products"),
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        secureUrl: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Products`,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: buildTitle("All Products"),
    description: buildDescription(
      "Browse all premium study materials, notes, past papers, and resources at Smart Prep Station."
    ),
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}