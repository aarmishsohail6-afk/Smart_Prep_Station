"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BookStage from "@/components/shop/BookStage";
import type { SceneController } from "@/components/shop/bookScene";
import { shelfCover, shelfModel, type ProductOpenSpec } from "@/components/shop/shelfBooks";

// The student's pick is the Physics notes book: the real per-subject Notes product, with Physics already chosen.
// (The quote itself is still a placeholder: replace it with a real customer review.)
const PICK_SLUG = "expert-notes-subject";
const PICK_MODEL = shelfModel("expert-notes", "physics");
const PICK_COVER = shelfCover("expert-notes", "physics");
const ITEMS = [{ cover: PICK_COVER, model: PICK_MODEL }];

const QUOTE =
  "I stopped panicking before Physics papers. The notes explained each topic exactly the way the paper asked, and the past papers showed me my mistakes. I went from a B to an A in one term.";
const WORDS = QUOTE.split(" ");

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * A sticky stage: the book starts spine-first with faint text and, as the page scrolls,
 * turns to show its front cover while the text fades up. When the turn is complete the
 * stage releases and the page carries on scrolling.
 */
export default function CustomerPick({ onOpenProduct }: { onOpenProduct: (spec: ProductOpenSpec) => void }) {
  const wrapRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ctrl = useRef<SceneController | null>(null);
  const progress = useRef(0);
  const [cta, setCta] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let shown = false;
    const apply = () => {
      raf = 0;
      let p = 1;
      if (!reduced) {
        const r = wrap.getBoundingClientRect();
        p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      }
      progress.current = p;
      // words light up one after another as the page scrolls (first to last)
      const t = smooth(0.1, 0.82, p) * (WORDS.length + 3);
      wordRefs.current.forEach((w, i) => {
        if (w) w.style.setProperty("--w", clamp(t - i).toFixed(3));
      });
      const want = shown ? p > 0.82 : p > 0.92; // small hysteresis so the buttons don't flicker
      if (want !== shown) {
        shown = want;
        setCta(want);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="bs-pick-wrap" ref={wrapRef} aria-label="What a student said">
      <div className="bs-pick">
        <BookStage mode="scroll" items={ITEMS} getProgress={() => progress.current} controllerRef={ctrl} />
        <div className="bs-pick-text">
          <p className="eyebrow">What a student said</p>
          <blockquote style={{ margin: "18px 0 22px" }}>
            <span className="serif" style={{ display: "block", fontSize: 90, lineHeight: 0.6, height: 40, color: "var(--accent)" }}>“</span>
            <p className="serif bs-quote" aria-label={QUOTE} style={{ fontSize: "clamp(20px,2.3vw,32px)", lineHeight: 1.3, letterSpacing: "-0.01em" }}>
              {WORDS.map((w, i) => (
                <span key={i} aria-hidden="true" className="bs-w" ref={(el) => { wordRefs.current[i] = el; }}>
                  {w}{" "}
                </span>
              ))}
            </p>
            <cite style={{ display: "block", marginTop: 16, fontStyle: "normal", fontSize: 13, color: "var(--dim)" }}>— Hira A., Grade 10, Karachi</cite>
          </blockquote>
          <h3 className="serif" style={{ fontSize: "clamp(26px,3vw,40px)" }}>Physics <em>Notes</em></h3>
          <p style={{ color: "var(--dim)", margin: "6px 0 22px" }}>Grade IX–X · AKU-EB</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className={`btn-paper bs-cta${cta ? " on" : ""}`}
              onClick={() =>
                onOpenProduct({
                  slug: PICK_SLUG,
                  title: "Physics Notes",
                  cover: PICK_COVER,
                  model: PICK_MODEL,
                  origin: ctrl.current?.originFor(0),
                  preselect: { Subject: "Physics" },
                })
              }
            >
              View Details
            </button>
            <Link href="/products" className={`uline bs-cta${cta ? " on" : ""}`} style={{ transitionDelay: cta ? "0.14s" : "0s" }}>
              Order a copy
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
