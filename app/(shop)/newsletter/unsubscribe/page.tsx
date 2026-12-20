"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MailX, CheckCircle2, Loader2, AlertCircle } from "lucide-react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error" | "form">("loading");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (token) {
      unsubscribeWithToken(token);
    } else {
      setStatus("form");
    }
  }, [token]);

  async function unsubscribeWithToken(t: string) {
    setStatus("loading");
    const res = await fetch(`/api/newsletter/unsubscribe?token=${t}`);
    const data = await res.json();
    if (res.ok) {
      setStatus("success");
      setMessage(data.data.message);
    } else {
      setStatus("error");
      setMessage(data.error || "Something went wrong.");
    }
  }

  async function handleEmailUnsubscribe(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const res = await fetch("/api/newsletter/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatus("success");
      setMessage(data.data.message);
    } else {
      setStatus("error");
      setMessage(data.error || "Something went wrong.");
    }
  }

  return (
    <div className="bg-[#f3ede3] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {status === "loading" && (
          <div>
            <Loader2 className="w-12 h-12 text-[#9c4a2f] animate-spin mx-auto mb-4" />
            <p className="text-[#2a2521]">Processing your request...</p>
          </div>
        )}

        {status === "success" && (
          <div>
            <div className="w-20 h-20 bg-[#2a2521]/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-10 h-10 text-[#9c4a2f]" />
            </div>
            <h1 className="text-2xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521] mb-2">Unsubscribed</h1>
            <p className="text-[#2a2521] mb-6">{message}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#2a2521] hover:bg-[#9c4a2f] text-[#fbf8f1] font-bold py-3 px-8 rounded-xl transition-colors"
            >
              Back to SPS
            </Link>
          </div>
        )}

        {status === "error" && (
          <div>
            <div className="w-20 h-20 bg-red-700/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <AlertCircle className="w-10 h-10 text-red-700" />
            </div>
            <h1 className="text-2xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521] mb-2">Oops!</h1>
            <p className="text-red-700 mb-6">{message}</p>
            <button
              onClick={() => setStatus("form")}
              className="text-[#9c4a2f] text-sm hover:underline"
            >
              Try with your email address instead
            </button>
          </div>
        )}

        {status === "form" && (
          <div>
            <div className="w-20 h-20 bg-[#fbf8f1] rounded-full flex items-center justify-center mx-auto mb-5">
              <MailX className="w-10 h-10 text-[#2a2521]" />
            </div>
            <h1 className="text-2xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521] mb-2">Unsubscribe</h1>
            <p className="text-[#2a2521] mb-6">
              Enter your email address to unsubscribe from the SPS newsletter.
            </p>
            <form onSubmit={handleEmailUnsubscribe} className="space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full bg-[#f3ede3] border border-[rgba(42,37,33,0.13)] rounded-xl px-5 py-3.5 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f]"
              />
              <button
                type="submit"
                className="w-full bg-[#fbf8f1] hover:bg-[#ebe3d6] text-[#2a2521] font-bold py-3.5 rounded-xl transition-colors"
              >
                Unsubscribe
              </button>
            </form>
            <Link href="/" className="block mt-4 text-[#7b7166] text-sm hover:text-[#2a2521]">
              Cancel, take me back
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#f3ede3] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}