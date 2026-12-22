"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import BookStage from "@/components/shop/BookStage";
import type { SceneController } from "@/components/shop/bookScene";
import type { ProductOpenSpec } from "@/components/shop/shelfBooks";
import type { TestimonialCfg } from "@/lib/landing-config";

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
export default function CustomerPick({ t, onOpenProduct }: { t: TestimonialCfg; onOpenProduct: (spec: ProductOpenSpec) => void }) {
  const WORDS = useMemo(() => t.quote.split(" "), [t.quote]);
  const ITEMS = useMemo(() => [{ cover: t.cover, model: t.model || undefined }], [t.cover, t.model]);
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
      const tw = smooth(0.1, 0.82, p) * (WORDS.length + 3);
      wordRefs.current.forEach((w, i) => {
        if (w) w.style.setProperty("--w", clamp(tw - i).toFixed(3));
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
  }, [WORDS.length]);

  return (
    <section className="bs-pick-wrap" ref={wrapRef} aria-label={t.eyebrow || "Testimonial"}>
      <div className="bs-pick">
        <BookStage mode="scroll" items={ITEMS} getProgress={() => progress.current} controllerRef={ctrl} />
        <div className="bs-pick-text">
          {t.eyebrow && <p className="eyebrow">{t.eyebrow}</p>}
          <blockquote style={{ margin: "18px 0 22px" }}>
            <span className="serif" style={{ display: "block", fontSize: 90, lineHeight: 0.6, height: 40, color: "var(--accent)" }}>“</span>
            <p className="serif bs-quote" aria-label={t.quote} style={{ fontSize: "clamp(20px,2.3vw,32px)", lineHeight: 1.3, letterSpacing: "-0.01em" }}>
              {WORDS.map((w, i) => (
                <span key={i} aria-hidden="true" className="bs-w" ref={(el) => { wordRefs.current[i] = el; }}>
                  {w}{" "}
                </span>
              ))}
            </p>
            <cite style={{ display: "block", marginTop: 16, fontStyle: "normal", fontSize: 13, color: "var(--dim)" }}>{t.author && `— ${t.author}`}</cite>
          </blockquote>
          <h3 className="serif" style={{ fontSize: "clamp(26px,3vw,40px)" }}>{t.title} <em>{t.titleEm}</em></h3>
          <p style={{ color: "var(--dim)", margin: "6px 0 22px" }}>{t.subtitle}</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className={`btn-paper bs-cta${cta ? " on" : ""}`}
              onClick={() =>
                t.slug &&
                onOpenProduct({
                  slug: t.slug,
                  title: `${t.title} ${t.titleEm}`.trim(),
                  cover: t.cover,
                  model: t.model || undefined,
                  origin: ctrl.current?.originFor(0),
                  preselect: t.variantValue ? { [t.variantGroup || "Subject"]: t.variantValue } : undefined,
                })
              }
            >
              {t.ctaLabel}
            </button>
            {t.linkLabel && <Link href={t.linkHref || "/products"} className={`uline bs-cta${cta ? " on" : ""}`} style={{ transitionDelay: cta ? "0.14s" : "0s" }}>
              {t.linkLabel}
            </Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
