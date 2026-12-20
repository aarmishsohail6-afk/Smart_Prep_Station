"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setIsSuccess(true);
        setEmail("");
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="py-12 md:py-16 bg-[#ebe3d6] border-t border-[rgba(42, 37, 33, 0.13)]">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-[#2a2521] mb-2 tracking-[-0.01em]">
          Stay Updated on New Study Packs
        </h2>
        <p className="text-[#2a2521] max-w-lg mx-auto text-sm md:text-base leading-relaxed mb-6">
          Receive alerts when new AKU-EB past papers, bundle deals, and revision guides are released.
        </p>

        {isSuccess ? (
          <div className="flex items-center justify-center gap-2 bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] rounded-lg py-3.5 px-5 max-w-md mx-auto">
            <CheckCircle2 className="w-5 h-5 text-[#9c4a2f]" strokeWidth={1.75} />
            <p className="text-[#9c4a2f] text-sm font-medium">
              Subscribed. Check your inbox for updates.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              required
              className="flex-1 bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] rounded-lg px-4 h-11 text-[#2a2521] placeholder-[#7b7166] focus:outline-none focus:border-[#9c4a2f] transition-colors text-sm"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 bg-[#9c4a2f] hover:bg-[#7f3a23] disabled:opacity-50 text-[#fbf8f1] font-semibold h-11 px-6 rounded-lg transition-colors whitespace-nowrap active:scale-[0.97] text-sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Subscribe"
              )}
            </button>
          </form>
        )}

        {error && <p className="text-red-400 text-sm mt-3">{error}</p>}

        <p className="text-[#7b7166] text-xs mt-4">
          No spam, unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}