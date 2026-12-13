import type { Metadata } from "next";
import BookshopHome from "@/components/shop/BookshopHome";

export const metadata: Metadata = {
  title: "Smart Prep Station — An Independent Study Bookshop",
  description:
    "Annotated past papers, syllabus notebooks, and thread-sewn study editions printed on warm 90 gsm paper.",
};

export default function HomePage() {
  return <BookshopHome />;
}
