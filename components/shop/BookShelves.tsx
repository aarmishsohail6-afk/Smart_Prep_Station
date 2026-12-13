"use client";

import Link from "next/link";
import { useMemo } from "react";
import FadeIn from "@/components/shop/FadeIn";
import BookStage from "@/components/shop/BookStage";
import type { BookOrigin, BookshopItem } from "@/components/shop/OpenBookModal";

const COVERS = ["/images/covers/physics.jpg", "/images/covers/english.jpg", "/images/covers/urdu.jpg"];
const SUBJECTS = ["Physics", "Chemistry", "Biology", "Computer Science", "Pak Studies"];

// NOTE: prices below are placeholders — replace with real catalogue prices / product slugs.
const SHELVES = [
  { id: "papers", eyebrow: "Shelf one", lead: "Past", tail: "Papers", blurb: "Every past question, sorted by year and subject.", kind: "Past Papers", price: 650, offset: 0 },
  { id: "notes", eyebrow: "Shelf two", lead: "", tail: "Notes", blurb: "Clean chapter-wise notes, written for how the board asks.", kind: "Notes", price: 650, offset: 1 },
  { id: "slos", eyebrow: "Shelf three", lead: "", tail: "SLOs", blurb: "Every student learning outcome, explained and checked off.", kind: "SLOs", price: 650, offset: 2 },
];

function toItem(kind: string, subject: string, i: number, cover: string, price: number): BookshopItem {
  return {
    id: `shelf-${kind}-${subject}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title: `${subject} — ${kind}`,
    subtitle: kind,
    board: "AKU-EB · Grade IX–XII",
    price,
    spineColor: ["#4A3D33", "#3F4B57", "#5F6B56", "#7C5D43", "#9C4A2F"][i % 5],
    image: cover,
    pages: 190,
    excerpt: `${kind} for ${subject}, printed and bound for the AKU-EB board.`,
    toc: ["Chapter-wise sections", "Year-wise sets", "Exam-style practice", "Quick revision pages"],
  };
}

export default function BookShelves({ onOpenBook }: { onOpenBook: (b: BookshopItem, origin?: BookOrigin) => void }) {
  const rows = useMemo(
    () =>
      SHELVES.map((s) => {
        const books = SUBJECTS.map((sub, i) => toItem(s.kind, sub, i, COVERS[(i + s.offset) % 3], s.price));
        return { ...s, books, items: books.map((b) => ({ cover: b.image })) };
      }),
    []
  );

  return (
    <section className="paper-section" aria-labelledby="shelves-heading" id="shelves">
      <div className="max-w-[1360px] mx-auto">
        <p className="eyebrow">Shelf by shelf</p>
        <FadeIn as="h2" id="shelves-heading" className="serif mt-2 mb-12" style={{ fontSize: "clamp(34px,4.2vw,64px)", lineHeight: 1, letterSpacing: "-0.02em" }}>
          Walk the <em>shelves</em>
        </FadeIn>
        {rows.map((r) => (
          <div key={r.id} className="bs-row">
            <div>
              <p className="eyebrow">{r.eyebrow}</p>
              <h3 className="serif" style={{ fontSize: "clamp(30px,3.4vw,48px)", lineHeight: 1, margin: "10px 0" }}>
                {r.lead} <em>{r.tail}</em>
              </h3>
              <p style={{ color: "var(--dim)", fontSize: 14, marginBottom: 14 }}>{r.blurb}</p>
              <Link href="/products" className="uline">See all</Link>
            </div>
            <BookStage
              mode="shelf"
              items={r.items}
              labels={r.books.map((b) => b.title)}
              tips={r.books.map((b) => ({ eyebrow: b.board, title: b.title, meta: `Rs ${b.price.toLocaleString()}` }))}
              onPick={(i, origin) => onOpenBook(r.books[i], origin)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
