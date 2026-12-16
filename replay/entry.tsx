// Standalone replay harness for the order-confirmation scene (box → receipt → invoice button → box leaves → info blocks).
// Built by replay/build.mjs into one self-contained HTML file. NOT part of the Next.js app.
import React, { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import PackOverlay, { warmPackAnimation } from "@/components/shop/PackOverlay";

const fmt = (n: number) => "Rs. " + n.toLocaleString("en-PK");
const BOOKS = [
  { name: "Model Papers Bundle", price: 549, variant: "Class 9 / Science Group" }, { name: "Physics Past Papers", price: 1200, variant: "2020-2024" },
  { name: "Chemistry Notes 2027", price: 850 }, { name: "Biology Crash Course", price: 990 },
  { name: "English Grammar Pro", price: 640 }, { name: "Mathematics Vol. 2", price: 1100 },
];

function scenario(n: number) {
  const picked = BOOKS.slice(0, n);
  const subtotal = picked.reduce((a, b) => a + b.price, 0);
  const shipping = 200;
  return {
    items: picked.map((b) => ({ name: b.name })),
    receipt: {
      orderNumber: "SPS-20261215-411304",
      lines: picked.map((b) => ({ qty: 1, name: b.name, amt: b.price, variant: (b as any).variant })),
      subtotal, shipping, discount: 0, tax: 0, total: subtotal + shipping, fmt, payment: "Cash on Delivery",
    },
    confirm: {
      orderId: "demo-order", orderNumber: "SPS-20261215-411304", placedOn: "15 December 2026", estimatedDelivery: "27 December 2026",
      addressName: "Abdh Aksid Sjdkfo", addressLine: "Flat no.17, 4th Floor Noorani Nagar, Mill street, Garden, west, Karachi, Karachi, Pakistan - 75500",
    },
  };
}

function App() {
  const [run, setRun] = useState(1);
  const [n, setN] = useState(1);
  const [note, setNote] = useState("");
  const s = React.useMemo(() => scenario(n), [n]);
  React.useEffect(() => { warmPackAnimation(); const k = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) setRun((x) => x + 1); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const demoDownload = async () => { await new Promise((r) => setTimeout(r, 700)); setNote("Demo: here the real /api/orders/{id}/invoice PDF is downloaded."); setTimeout(() => setNote(""), 3500); };
  return (
    <div className="shop-bookshop" style={{ minHeight: "100vh" }}>
      <PackOverlay key={run} items={s.items} receipt={s.receipt} confirm={s.confirm} onDownloadInvoice={demoDownload} />
      <div className="rp-bar">
        <button onClick={() => setRun((x) => x + 1)} id="replay">↻ Replay (R)</button>
        <label>Books <select value={n} onChange={(e) => { setN(+e.target.value); setRun((x) => x + 1); }}>{[1, 2, 3, 6].map((v) => <option key={v}>{v}</option>)}</select></label>
        {note && <span className="rp-note">{note}</span>}
      </div>
    </div>
  );
}
createRoot(document.getElementById("app")!).render(<StrictMode><App /></StrictMode>);
