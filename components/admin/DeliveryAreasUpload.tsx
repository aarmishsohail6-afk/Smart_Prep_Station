"use client";

import { useEffect, useRef, useState } from "react";
import { Upload, Download, RotateCcw, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

interface Status {
  source: "default" | "custom";
  fileName: string | null;
  updatedAt: string | null;
  count: number;
  areas: { name: string; fee: number }[];
}

export default function DeliveryAreasUpload() {
  const [status, setStatus] = useState<Status | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string; details?: string[] } | null>(null);
  const [showList, setShowList] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/delivery-areas");
      const data = await res.json();
      if (data.success) setStatus(data.data);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMessage(null);
    setIsBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/delivery-areas", { method: "POST", body: form });
      const data = await res.json();
      if (data.success) {
        setMessage({
          type: "ok",
          text: data.data.message,
          details: data.data.warnings?.length ? data.data.warnings : undefined,
        });
        await load();
      } else {
        setMessage({ type: "err", text: data.error || "Upload failed.", details: data.errors });
      }
    } catch {
      setMessage({ type: "err", text: "Upload failed. Please try again." });
    } finally {
      setIsBusy(false);
    }
  }

  async function handleReset() {
    if (!window.confirm("Remove the uploaded file and go back to the default delivery areas?")) return;
    setMessage(null);
    setIsBusy(true);
    try {
      const res = await fetch("/api/admin/delivery-areas", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "ok", text: data.data.message });
        await load();
      } else {
        setMessage({ type: "err", text: data.error || "Reset failed." });
      }
    } catch {
      setMessage({ type: "err", text: "Reset failed. Please try again." });
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="border border-[rgba(42,37,33,0.14)] rounded-xl p-4 space-y-4">
      <div>
        <h3 className="text-[#2a2521] font-bold">Delivery charges by area (CSV)</h3>
        <p className="text-[#7b7166] text-xs mt-1">
          Upload a .csv with two columns: <b>Area</b> and <b>Delivery Price</b>. Once uploaded it replaces the
          default area list at checkout. If nothing is uploaded, the built-in default prices are used.
        </p>
      </div>

      {isLoading ? (
        <Loader2 className="w-5 h-5 text-[#9c4a2f] animate-spin" />
      ) : status ? (
        <div className="text-sm text-[#2a2521]">
          {status.source === "custom" ? (
            <p>
              Using uploaded file <b>{status.fileName || "delivery-areas.csv"}</b> — {status.count} areas
              {status.updatedAt ? ` (updated ${new Date(status.updatedAt).toLocaleString("en-PK")})` : ""}.
            </p>
          ) : (
            <p>Using the default delivery areas — {status.count} areas.</p>
          )}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
        <button
          type="button"
          disabled={isBusy}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 bg-[#2a2521] hover:bg-[#453d36] disabled:opacity-50 text-[#f3ede3] font-bold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          Upload CSV
        </button>
        <a
          href="/api/admin/delivery-areas?format=csv"
          className="inline-flex items-center gap-2 border border-[rgba(42,37,33,0.14)] hover:border-[#9c4a2f] text-[#2a2521] font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          Download current list
        </a>
        {status?.source === "custom" && (
          <button
            type="button"
            disabled={isBusy}
            onClick={handleReset}
            className="inline-flex items-center gap-2 border border-[rgba(42,37,33,0.14)] hover:border-red-600 hover:text-red-700 disabled:opacity-50 text-[#2a2521] font-medium px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restore defaults
          </button>
        )}
      </div>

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
          <div className="space-y-1">
            <p>{message.text}</p>
            {message.details && (
              <ul className="list-disc pl-4 text-xs space-y-0.5">
                {message.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {status && (
        <div>
          <button
            type="button"
            onClick={() => setShowList((v) => !v)}
            className="text-xs text-[#9c4a2f] hover:underline"
          >
            {showList ? "Hide" : "Preview"} areas
          </button>
          {showList && (
            <div className="mt-2 max-h-64 overflow-y-auto border border-[rgba(42,37,33,0.14)] rounded-lg">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-[#fbf8f1]">
                  <tr className="text-left text-xs uppercase text-[#2a2521]">
                    <th className="px-3 py-2">Area</th>
                    <th className="px-3 py-2">Delivery Price</th>
                  </tr>
                </thead>
                <tbody>
                  {status.areas.map((a) => (
                    <tr key={a.name} className="border-t border-[rgba(42,37,33,0.14)] text-[#2a2521]">
                      <td className="px-3 py-1.5">{a.name}</td>
                      <td className="px-3 py-1.5">Rs. {a.fee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
