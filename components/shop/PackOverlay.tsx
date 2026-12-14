"use client";
import { useEffect, useRef, useState } from "react";
import { preparePack, preloadPackAssets, type PackController, type PackItem } from "@/lib/packAnimation";

/** Call once when the shop mounts so the first "Place order" has zero delay. */
export const warmPackAnimation = () => void preloadPackAssets().catch(() => {});

/** Box part only: cream background, box animation, caption, "Skip" button. */
export default function PackOverlay({ items, onDone, autoMs = 10000 }: { items: PackItem[]; onDone: () => void; autoMs?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState("");
  const [skip, setSkip] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let raf = 0, ctl: PackController | null = null, dead = false;
    preparePack(items).then((c) => {
      if (dead) return c.dispose();
      ctl = c;
      c.mount(host.current!);
      const t0 = performance.now();
      const tick = () => {
        const t = Math.min((performance.now() - t0) / 1000, c.duration);
        c.render(t);
        setCaption(c.caption(t));
        if (t < c.duration) raf = requestAnimationFrame(tick);
        else setSkip(true);
      };
      tick();
    });
    return () => { dead = true; cancelAnimationFrame(raf); ctl?.dispose(); };
  }, [items]);

  useEffect(() => {
    if (!skip) return;
    const id = setTimeout(() => done.current(), autoMs);
    return () => clearTimeout(id);
  }, [skip, autoMs]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: "#faf5ea" }}>
      <div ref={host} className="min-h-0 flex-1" />
      <p className="pb-10 text-center text-sm tracking-wide text-stone-600">{caption}</p>
      <button onClick={onDone} className="absolute right-4 top-4 rounded-full border border-stone-400 px-4 py-1.5 text-sm text-stone-700">
        {skip ? "Continue" : "Skip animation"}
      </button>
    </div>
  );
}
