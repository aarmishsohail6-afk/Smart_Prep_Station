"use client";

import { useState, useEffect } from "react";
import { X, Copy, Check, Share2, ExternalLink } from "lucide-react";

interface Props {
  productSlug: string;
  productName: string;
  onClose: () => void;
}

export default function AffiliateShareModal({ productSlug, productName, onClose }: Props) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/affiliate/link?slug=${productSlug}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setLink(data.data.link);
      })
      .finally(() => setIsLoading(false));
  }, [productSlug]);

  async function handleCopy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2a2521]/45 backdrop-blur-sm">
      <div className="bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] rounded-2xl w-full max-w-md p-6 relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#2a2521] hover:text-[#2a2521] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[#9c4a2f]/10 flex items-center justify-center">
            <Share2 className="w-5 h-5 text-[#9c4a2f]" />
          </div>
          <div>
            <h3 className="text-[#2a2521] font-bold text-lg">Share Your Affiliate Link</h3>
            <p className="text-[#2a2521] text-xs">Earn 2.5% commission on every sale</p>
          </div>
        </div>

        {/* Product */}
        <p className="text-[#2a2521] text-sm mb-4">
          Sharing link for: <span className="text-[#2a2521] font-medium">{productName}</span>
        </p>

        {/* Link Box */}
        {isLoading ? (
          <div className="h-14 bg-[#f3ede3] rounded-xl border border-[rgba(42, 37, 33, 0.13)] animate-pulse" />
        ) : link ? (
          <div className="flex items-center gap-2 bg-[#f3ede3] border border-[rgba(42, 37, 33, 0.13)] rounded-xl p-3 mb-5">
            <p className="flex-1 text-[#2a2521] text-xs truncate font-mono">{link}</p>
            <button
              onClick={handleCopy}
              className="shrink-0 flex items-center gap-1.5 bg-[#9c4a2f] hover:bg-[#7f3a23] text-[#fbf8f1] font-bold px-3 py-1.5 rounded-lg text-xs transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        ) : (
          <p className="text-red-400 text-sm mb-5">Failed to load your affiliate link.</p>
        )}

        {/* Tips */}
        <div className="bg-[#f3ede3] rounded-xl border border-[rgba(42, 37, 33, 0.13)] p-4 space-y-2 mb-5">
          <p className="text-[#9c4a2f] text-xs font-semibold uppercase tracking-wider">Tips</p>
          <ul className="space-y-1 text-[#2a2521] text-xs">
            <li>• Share on Instagram, WhatsApp, or YouTube for best results</li>
            <li>• Your cookie lasts 14 days — buyers don't have to purchase immediately</li>
            <li>• Commission is confirmed once the order is delivered</li>
          </ul>
        </div>

        {/* Dashboard link */}
        <a
          href="/affiliate/dashboard"
          className="flex items-center justify-center gap-2 text-[#2a2521] hover:text-[#2a2521] text-sm transition-colors"
        >
          View your dashboard <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

