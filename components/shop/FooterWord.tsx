"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Giant italic brand word. Letters blur away as it scrolls out of view and un-blur
 * again every time it scrolls back in.
 */
export default function FooterWord({ word = "Smart Prep Station" }: { word?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        // un-blur as soon as it is mostly on screen, blur again as soon as it starts leaving
        const e = es[es.length - 1];
        setOn(e.isIntersecting && e.intersectionRatio >= 0.45);
      },
      { threshold: [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`foot-word${on ? " in" : ""}`} aria-label={word} role="img">
      {Array.from(word).map((c, i) => (
        <span key={i} aria-hidden="true" style={{ ["--k" as string]: i }}>{c === " " ? " " : c}</span>
      ))}
    </div>
  );
}
