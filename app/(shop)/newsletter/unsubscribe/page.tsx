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
    <div className="bg-[#f3ede3] min-h-[calc(100svh-var(--hdr,62px))] flex items-center justify-center px-6 py-16 md:py-24">
      <div className="w-full max-w-lg text-center flex flex-col items-center">
        {status === "loading" && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-14 h-14 text-[#9c4a2f] animate-spin mb-6" />
            <p className="text-[#2a2521] text-lg">Processing your request...</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center">
            <div className="w-28 h-28 md:w-32 md:h-32 bg-[#fbf8f1] rounded-full flex items-center justify-center mb-8 shadow-[inset_0_0_0_1px_rgba(42,37,33,0.13)]">
              <CheckCircle2 className="w-12 h-12 md:w-14 md:h-14 text-[#9c4a2f]" strokeWidth={1.5} />
            </div>
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#9c4a2f] mb-4">All done</p>
            <h1 className="text-4xl md:text-5xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521] mb-4 tracking-[-0.025em] leading-[1.02]">
              You&apos;re <i className="text-[#9c4a2f]">unsubscribed</i>.
            </h1>
            <p className="text-[#7b7166] text-base md:text-lg leading-relaxed max-w-[42ch] mb-10">{message}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#2a2521] hover:bg-[#9c4a2f] text-[#fbf8f1] font-bold py-3 px-8 rounded-xl transition-colors"
            >
              Back to SPS
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center">
            <div className="w-28 h-28 md:w-32 md:h-32 bg-red-700/10 rounded-full flex items-center justify-center mb-8">
              <AlertCircle className="w-12 h-12 md:w-14 md:h-14 text-red-700" strokeWidth={1.5} />
            </div>
            <h1 className="text-4xl md:text-5xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521] mb-4 tracking-[-0.025em] leading-[1.02]">
              Something <i className="text-[#9c4a2f]">went wrong</i>.
            </h1>
            <p className="text-red-700 text-base md:text-lg mb-8 max-w-[42ch]">{message}</p>
            <button
              onClick={() => setStatus("form")}
              className="text-[#9c4a2f] text-sm hover:underline"
            >
              Try with your email address instead
            </button>
          </div>
        )}

        {status === "form" && (
          <div className="flex flex-col items-center w-full">
            <div className="w-28 h-28 md:w-32 md:h-32 bg-[#fbf8f1] rounded-full flex items-center justify-center mb-8 shadow-[inset_0_0_0_1px_rgba(42,37,33,0.13)]">
              <MailX className="w-12 h-12 md:w-14 md:h-14 text-[#2a2521]" strokeWidth={1.5} />
            </div>
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#9c4a2f] mb-4">Newsletter</p>
            <h1 className="text-4xl md:text-5xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521] mb-4 tracking-[-0.025em] leading-[1.02]">
              <i className="text-[#9c4a2f]">Unsubscribe</i>
            </h1>
            <p className="text-[#7b7166] text-base md:text-lg leading-relaxed max-w-[40ch] mb-10">
              Enter your email address to unsubscribe from the SPS newsletter.
            </p>
            <form onSubmit={handleEmailUnsubscribe} className="space-y-3 w-full max-w-sm">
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
            <Link href="/" className="block mt-6 text-[#7b7166] text-sm hover:text-[#2a2521]">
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
        <div className="min-h-[calc(100svh-var(--hdr,62px))] bg-[#f3ede3] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
