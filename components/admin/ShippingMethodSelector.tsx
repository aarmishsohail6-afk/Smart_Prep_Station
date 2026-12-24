"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, AlertTriangle, MapPinned, Wallet, Rocket } from "lucide-react";

type Mode = "AREA_BASED" | "FIXED";

export default function ShippingMethodSelector() {
  const [mode, setMode] = useState<Mode>("AREA_BASED");
  const [fixedFee, setFixedFee] = useState<string>("350");
  const [expressEnabled, setExpressEnabled] = useState(true);
  const [expressFee, setExpressFee] = useState<string>("100");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/shipping-method");
        const data = await res.json();
        if (data.success) {
          setMode(data.data.mode);
          setFixedFee(String(data.data.fixedFee));
          setExpressEnabled(data.data.expressEnabled !== false);
          setExpressFee(String(data.data.expressFee ?? 100));
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function save() {
    setMessage(null);
    const fee = Number(fixedFee);
    if (fixedFee.trim() === "" || !Number.isFinite(fee) || fee < 0) {
      setMessage({ type: "err", text: "Enter a valid fixed shipping fee (0 or more)." });
      return;
    }
    const exFee = Number(expressFee);
    if (expressFee.trim() === "" || !Number.isFinite(exFee) || exFee < 0) {
      setMessage({ type: "err", text: "Enter a valid Express Delivery fee (0 or more)." });
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/shipping-method", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, fixedFee: Math.round(fee), expressEnabled, expressFee: Math.round(exFee) }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({
          type: "ok",
          text:
            mode === "FIXED"
              ? `Saved. Every order now pays a fixed Rs. ${Math.round(fee)} shipping fee.`
              : "Saved. Shipping is now calculated by delivery area.",
        });
      } else {
        setMessage({ type: "err", text: data.error || "Save failed." });
      }
    } catch {
      setMessage({ type: "err", text: "Save failed. Please try again." });
    } finally {
      setIsSaving(false);
    }
  }

  const card = (active: boolean) =>
    `flex-1 text-left rounded-xl border p-4 transition-colors ${
      active ? "border-[#9c4a2f] bg-[#9c4a2f]/10" : "border-[rgba(42,37,33,0.14)] hover:border-[#9c4a2f]/60"
    }`;

  return (
    <div className="border border-[rgba(42,37,33,0.14)] rounded-xl p-4 space-y-4">
      <div>
        <h3 className="text-[#2a2521] font-bold">Shipping method</h3>
        <p className="text-[#7b7166] text-xs mt-1">
          Choose how delivery charges are calculated at checkout. Customers always pick a delivery area and pin their
          location on the map; only the fee changes.
        </p>
      </div>

      {isLoading ? (
        <Loader2 className="w-5 h-5 text-[#9c4a2f] animate-spin" />
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => setMode("AREA_BASED")} className={card(mode === "AREA_BASED")}>
              <div className="flex items-center gap-2 text-[#2a2521] font-bold text-sm">
                <MapPinned className="w-4 h-4 text-[#9c4a2f]" /> Area-based shipping
              </div>
              <p className="text-[#7b7166] text-xs mt-1">
                Fee depends on the delivery area (list / CSV below). Customers see each area&apos;s price.
              </p>
            </button>
            <button type="button" onClick={() => setMode("FIXED")} className={card(mode === "FIXED")}>
              <div className="flex items-center gap-2 text-[#2a2521] font-bold text-sm">
                <Wallet className="w-4 h-4 text-[#9c4a2f]" /> Fixed shipping fee
              </div>
              <p className="text-[#7b7166] text-xs mt-1">
                One flat fee for every order. Area list shows no prices; the fixed fee is shown instead.
              </p>
            </button>
          </div>

          {mode === "FIXED" && (
            <label className="block max-w-xs">
              <span className="text-[#2a2521] text-sm font-medium">Fixed shipping fee (PKR)</span>
              <input
                type="number"
                min={0}
                step={1}
                value={fixedFee}
                onChange={(e) => setFixedFee(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[rgba(42,37,33,0.14)] bg-transparent px-3 py-2 text-sm text-[#2a2521] focus:outline-none focus:border-[#9c4a2f]"
              />
            </label>
          )}

          <div className="rounded-xl border border-[rgba(42,37,33,0.14)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#2a2521] font-bold text-sm">
              <Rocket className="w-4 h-4 text-[#9c4a2f]" /> Express Delivery
            </div>
            <p className="text-[#7b7166] text-xs">
              Optional upgrade customers can tick on the shipping step. Its fee is added to their shipping charges and the
              estimated delivery becomes within 5 days.
            </p>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={expressEnabled}
                onChange={(e) => setExpressEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#9c4a2f]"
              />
              <span className="text-[#2a2521] text-sm">Offer Express Delivery at checkout</span>
            </label>
            {expressEnabled && (
              <label className="block max-w-xs">
                <span className="text-[#2a2521] text-sm font-medium">Express Delivery fee (PKR)</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={expressFee}
                  onChange={(e) => setExpressFee(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(42,37,33,0.14)] bg-transparent px-3 py-2 text-sm text-[#2a2521] focus:outline-none focus:border-[#9c4a2f]"
                />
              </label>
            )}
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={save}
            className="inline-flex items-center gap-2 bg-[#2a2521] hover:bg-[#453d36] disabled:opacity-50 text-[#f3ede3] font-bold px-4 py-2 rounded-lg text-sm transition-colors"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save shipping settings
          </button>
        </>
      )}

      {message && (
        <div
          className={`flex gap-2 p-3 rounded-xl text-sm border ${
            message.type === "ok"
              ? "bg-[#9c4a2f]/10 border-[#9c4a2f]/20 text-[#9c4a2f]"
              : "bg-red-500/10 border-red-500/20 text-red-700"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          )}
          <p>{message.text}</p>
        </div>
      )}
    </div>
  );
}
