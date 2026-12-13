"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import FadeIn from "@/components/shop/FadeIn";

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export default function VisitSection() {
  const boxRef = useRef<HTMLDivElement>(null);

  // The photo block starts as a smaller window and opens up to its full size as it scrolls in.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const apply = () => {
      raf = 0;
      let p = 1;
      if (!reduced) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the block's top edge enters the screen, 1 once it is about 40% up the screen
        p = clamp((vh - r.top) / (vh * 0.6));
      }
      const e = p * p * (3 - 2 * p);
      el.style.setProperty("--open", e.toFixed(3));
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
    <section className="paper-section bs-visit" id="visit">
      <div ref={boxRef} className="bs-ph">
        <Image
          src="/images/visit-student.jpg"
          alt="A student at a sunlit desk, looking worried over an exam result sheet"
          fill
          sizes="(max-width: 899px) 100vw, 55vw"
          className="bs-ph-img"
        />
      </div>
      <div>
        <p className="eyebrow">Better preparation. Better grades.</p>
        <FadeIn as="h2" className="serif" style={{ fontSize: "clamp(34px,4.2vw,64px)", lineHeight: 1, letterSpacing: "-0.02em", marginTop: 14 }}>
          TIME FOR A <em>COMEBACK</em>
        </FadeIn>
        <p style={{ maxWidth: 460, color: "var(--dim)", margin: "20px 0 28px" }}>
          Struggling to get the grades you want? We&apos;ve got you covered. Find quality past papers, notes, and study resources designed to help you understand better, practise smarter, and improve your results.
        </p>
        <Link href="/products" className="btn-paper">
          Start Improving
        </Link>
      </div>
    </section>
  );
}
