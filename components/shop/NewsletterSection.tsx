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
    <section className="py-12 md:py-16 bg-[#101329] border-t border-[rgba(201,198,214,0.14)]">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] mb-2 tracking-[-0.01em]">
          Stay Updated on New Study Packs
        </h2>
        <p className="text-[#C9C6D6] max-w-lg mx-auto text-sm md:text-base leading-relaxed mb-6">
          Receive alerts when new AKU-EB past papers, bundle deals, and revision guides are released.
        </p>

        {isSuccess ? (
          <div className="flex items-center justify-center gap-2 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg py-3.5 px-5 max-w-md mx-auto">
            <CheckCircle2 className="w-5 h-5 text-[#C8FF1F]" strokeWidth={1.75} />
            <p className="text-[#C8FF1F] text-sm font-medium">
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
              className="flex-1 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 h-11 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-semibold h-11 px-6 rounded-lg transition-colors whitespace-nowrap active:scale-[0.97] text-sm"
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

        <p className="text-[#9995AD] text-xs mt-4">
          No spam, unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}