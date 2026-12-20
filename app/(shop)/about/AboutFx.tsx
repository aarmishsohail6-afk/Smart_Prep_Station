"use client";

import { useEffect } from "react";

/**
 * Scroll-reveal for the About page. Elements with `.ab-rv` start hidden only once this has run
 * (the `.ab-armed` class), so the page is fully readable without JavaScript.
 */
export default function AboutFx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".ab");
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(".ab-rv"));
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    root.classList.add("ab-armed");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      root.classList.remove("ab-armed");
    };
  }, []);

  return null;
}
