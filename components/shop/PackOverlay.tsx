"use client";
import { useEffect, useRef, useState } from "react";
import PackReceipt, { type ReceiptData, type ReceiptStage } from "@/components/shop/PackReceipt";
import { preparePack, preloadBundleIds, preloadPackAssets, type PackController, type PackItem } from "@/lib/packAnimation";

/** Call once when the shop mounts so the first "Place order" has zero delay. */
export const warmPackAnimation = () => {
  void preloadBundleIds();
  void preloadPackAssets().catch(() => {});
  if (typeof document !== "undefined") {
    new Image().src = "/images/logo.png";
    if (!document.getElementById("rcpt-font")) {
      const l = document.createElement("link");
      l.id = "rcpt-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap";
      document.head.appendChild(l);
    }
  }
};

/** Box part only: cream background, box animation, caption, "Skip" button. */
export default function PackOverlay({ items, receipt, onDone, autoMs = 10000 }: { items: PackItem[]; receipt?: ReceiptData; onDone: () => void; autoMs?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState("");
  const [skip, setSkip] = useState(false);
  const stage = useRef<ReceiptStage | null>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let raf = 0, ctl: PackController | null = null, dead = false;
    preparePack(items).then((c) => {
      if (dead) return c.dispose();
      ctl = c;
      c.mount(host.current!);
      const t0 = performance.now();
      // the receipt starts printing as the box finishes sliding left (the scene holds 0.6s at the end)
      const rStart = c.duration - 0.6;
      let started = false;
      const tick = () => {
        const t = Math.min((performance.now() - t0) / 1000, c.duration);
        c.render(t);
        if (receipt && t >= rStart && !started) {
          started = true;
          stage.current?.start();
          stage.current?.done.then(() => { if (!dead) { setCaption("All done, thank you!"); setSkip(true); } });
          if (window.matchMedia("(max-width: 639px)").matches) host.current!.style.opacity = "0"; // phones: the box ships off, the receipt takes the screen
        }
        if (!started || !receipt) setCaption(c.caption(t));
        else setCaption("Printing your receipt…");
        if (t < c.duration) raf = requestAnimationFrame(tick);
        else if (!receipt) setSkip(true);
      };
      tick();
    });
    return () => { dead = true; cancelAnimationFrame(raf); ctl?.dispose(); };
  }, [items, receipt]);

  useEffect(() => {
    if (!skip) return;
    const id = setTimeout(() => done.current(), autoMs);
    return () => clearTimeout(id);
  }, [skip, autoMs]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: "#faf5ea" }}>
      <div className="relative min-h-0 flex-1">
        <div ref={host} className="absolute inset-0 transition-opacity duration-700" />
        {receipt && (
          <div className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[min(640px,54vw)]">
            <PackReceipt data={receipt} stageRef={stage} />
          </div>
        )}
      </div>
      <p className="pb-10 text-center text-sm tracking-wide text-stone-600">{caption}</p>
      <button onClick={onDone} className="absolute right-4 top-4 rounded-full border border-stone-400 px-4 py-1.5 text-sm text-stone-700">
        {skip ? "Continue" : "Skip animation"}
      </button>
    </div>
  );
}
