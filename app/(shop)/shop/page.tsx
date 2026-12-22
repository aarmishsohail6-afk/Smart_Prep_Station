import type { Metadata } from "next";
import BookshopHome from "@/components/shop/BookshopHome";
import { getLandingConfig } from "@/lib/landing-config-server";

export const metadata: Metadata = {
  title: "Smart Prep Station — Ace your exams",
  description:
    "Annotated past papers, syllabus notebooks, and thread-sewn study editions printed on warm 90 gsm paper.",
};

// The layout is editable in Admin > Landing page; it is read (cached 60s, cleared on save) on each request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const config = await getLandingConfig();
  return <BookshopHome config={config} />;
}
