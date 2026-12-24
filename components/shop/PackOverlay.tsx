"use client";
import { DELIVERY_ETA_LABEL } from "@/lib/delivery";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Download, Loader2, MapPin, Truck } from "lucide-react";
import PackReceipt, { type ReceiptData, type ReceiptStage } from "@/components/shop/PackReceipt";
import { preparePack, preloadBundleIds, preloadPackAssets, type PackController, type PackItem } from "@/lib/packAnimation";
import { PACK_CSS } from "@/components/shop/packOverlayCss";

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

export interface ConfirmInfo {
  orderId: string;
  orderNumber: string;
  placedOn: string;
  estimatedDelivery: string;
  /** e.g. "Within 5 days" (express) - defaults to the standard label */
  etaLabel?: string;
  addressName: string;
  addressLine: string;
  trackHref?: string;
  shopHref?: string;
}

/** The finished order page: box packs itself, the receipt prints, then the box leaves and the order details pop up. */
export default function PackOverlay({
  items, receipt, confirm, onDownloadInvoice,
}: {
  items: PackItem[];
  receipt: ReceiptData;
  confirm: ConfirmInfo;
  /** override (the standalone replay page uses it); default downloads the existing invoice PDF of the order */
  onDownloadInvoice?: () => Promise<void>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<ReceiptStage | null>(null);
  const [caption, setCaption] = useState("");
  const [btn, setBtn] = useState(false); // download button popped up
  const [shown, setShown] = useState(0); // how many info blocks have popped up
  const [free, setFree] = useState(false); // animation over: normal page (scroll, select, copy)
  const [dl, setDl] = useState<"idle" | "busy" | "err">("idle");
  const [copied, setCopied] = useState(false);
  const copyNo = () => { try { void navigator.clipboard.writeText(confirm.orderNumber); } catch {} setCopied(true); setTimeout(() => setCopied(false), 1600); };

  useEffect(() => {
    let raf = 0, ctl: PackController | null = null, dead = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => { timers.push(setTimeout(() => { if (!dead) fn(); }, ms)); };
    const phone = () => window.matchMedia("(max-width: 899px)").matches;

    let finished = false;
    function finish() {
      finished = true;
      setCaption("");
      setBtn(true); // 1. the invoice button pops up above the receipt
      later(() => { // 2. the box slides away to the left
        const t0 = performance.now(), ms = 1000;
        const step = () => {
          const k = Math.min(1, (performance.now() - t0) / ms);
          ctl?.setExit(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
          if (k < 1 && !dead) raf = requestAnimationFrame(step);
        };
        step();
      }, 450);
      // 3. the info blocks pop up one after the other
      for (let i = 1; i <= 5; i++) later(() => setShown(i), 900 + i * 220);
      later(() => setFree(true), 900 + 5 * 220 + 500); // 4. normal page
    }

    preparePack(items).then((c) => {
      if (dead) return c.dispose();
      ctl = c;
      c.mount(host.current!);
      const t0 = performance.now();
      const rStart = c.duration - 0.6; // the receipt starts printing as the box finishes sliding
      let started = false;
      const tick = () => {
        const t = Math.min((performance.now() - t0) / 1000, c.duration);
        c.render(t);
        if (!started && t >= rStart) {
          started = true;
          stage.current?.start();
          stage.current?.done.then(() => { if (!dead) finish(); });
          if (phone()) host.current!.style.opacity = "0"; // phones: the box ships off, the receipt takes the screen
        }
        if (!started) setCaption(c.caption(t));
        else if (!finished) setCaption("Printing your receipt…");
        if (t < c.duration) raf = requestAnimationFrame(tick);
      };
      tick();
    });
    return () => { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); ctl?.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function download() {
    if (dl === "busy") return;
    setDl("busy");
    try {
      if (onDownloadInvoice) await onDownloadInvoice();
      else {
        const res = await fetch(`/api/orders/${confirm.orderId}/invoice`, { credentials: "same-origin" });
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `invoice-${confirm.orderNumber}.pdf`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
      setDl("idle");
    } catch { setDl("err"); }
  }

  const pop = (n: number) => `pk-pop${shown >= n ? " on" : ""}`;
  return (
    <div ref={root} className={`pk${free ? " free" : ""}`}>
      <style>{PACK_CSS}</style>
      <div className="pk-in">
        <div ref={host} className="pk-box" />

        <div className="pk-left">
          <section className={`pk-card ${pop(1)}`}>
            <span className="pk-pill"><Check className="w-3.5 h-3.5" /> Order confirmed</span>
            <p className="pk-label">Order number</p>
            <div className="pk-numrow">
              <p className="pk-num">{confirm.orderNumber}</p>
              <button type="button" className="pk-copy" onClick={copyNo} aria-label="Copy order number">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="pk-sub">Placed on {confirm.placedOn}</p>
          </section>

          <section className={`pk-card pk-info ${pop(2)}`}>
            <span className="pk-ico"><Truck className="w-5 h-5" /></span>
            <div>
              <p className="pk-label">Estimated delivery</p>
              <p className="pk-val">{confirm.estimatedDelivery}</p>
              <p className="pk-sub">{confirm.etaLabel ?? DELIVERY_ETA_LABEL}</p>
            </div>
          </section>

          <section className={`pk-card pk-info ${pop(3)}`}>
            <span className="pk-ico"><MapPin className="w-5 h-5" /></span>
            <div>
              <p className="pk-label">Shipping address</p>
              <p className="pk-val">{confirm.addressName}</p>
              <p className="pk-sub pk-addr">{confirm.addressLine}</p>
            </div>
          </section>

          <Link href={confirm.trackHref ?? "/account/orders"} className={`btn-paper ck-btn pk-act ${pop(4)}`}>
            Track Order <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href={confirm.shopHref ?? "/products"} className={`btn-paper-ghost ck-btn pk-act ${pop(5)}`}>
            Continue Shopping
          </Link>
        </div>

        <div className="pk-right">
          <div className="pk-btnrow">
            <button type="button" onClick={download} aria-hidden={!btn} tabIndex={btn ? 0 : -1}
              className={`btn-paper ck-btn pk-dl${btn ? " on" : ""}`} data-invoice>
              {dl === "busy" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download invoice
            </button>
            {dl === "err" && <p className="pk-dlerr">Couldn&apos;t download the invoice. Please try again.</p>}
          </div>
          <div className="pk-stage">
            <PackReceipt data={receipt} stageRef={stage} />
          </div>
        </div>
      </div>
      <p className="pk-cap" aria-live="polite">{caption}</p>
    </div>
  );
}
