"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Copy, Check, Share2, Smartphone } from "lucide-react";
import { toast } from "sonner";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  text?: string;
  url?: string;
}

function resolveShareableUrl(rawUrl?: string): string {
  const publicBase =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" && !window.location.hostname.includes("localhost") && !window.location.hostname.includes("127.0.0.1")
      ? window.location.origin
      : "https://smartprepstation.com");

  if (!rawUrl) {
    if (typeof window !== "undefined") {
      if (window.location.hostname.includes("localhost") || window.location.hostname.includes("127.0.0.1")) {
        return `${publicBase.replace(/\/$/, "")}${window.location.pathname}${window.location.search}${window.location.hash}`;
      }
      return window.location.href;
    }
    return publicBase;
  }

  // If the provided url contains localhost, rewrite origin to use public base domain
  if (rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1")) {
    try {
      const parsed = new URL(rawUrl);
      return `${publicBase.replace(/\/$/, "")}${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return rawUrl;
    }
  }

  return rawUrl;
}

export default function ShareModal({
  isOpen,
  onClose,
  title = "Smart Prep Station — Ace your exams",
  text = "Check out Smart Prep Station for premium study materials, competitive exams preparation, and more!",
  url,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const shareUrl = resolveShareableUrl(url);

  const fullShareText = `${text}\n${shareUrl}`;

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanNativeShare(true);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        toast.success("Link copied to clipboard");
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url: shareUrl,
        });
        toast.success("Shared successfully");
        onClose();
      } catch (err: any) {
        // User cancelled or share failed, ignore
        if (err?.name !== "AbortError") {
          toast.error("Sharing cancelled");
        }
      }
    }
  };

  const shareChannels = [
    {
      name: "WhatsApp",
      color: "bg-[#ebe3d6] text-[#2a2521] group-hover:bg-[#9c4a2f] group-hover:text-[#fbf8f1]",
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.72.45 3.4 1.3 4.88L2 22l5.36-1.4a9.9 9.9 0 0 0 4.68 1.19h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.13-2.9-7A9.82 9.82 0 0 0 12.04 2zm0 18.11h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.55-3.7 8.24-8.25 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.17.24-.64.81-.78.97-.15.17-.29.19-.54.06-.25-.12-1.04-.38-1.99-1.22-.73-.66-1.23-1.46-1.37-1.71-.15-.24-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.24.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.42-.14-.01-.31-.01-.47-.01a.9.9 0 0 0-.65.31c-.22.24-.85.83-.85 2.03s.87 2.36.99 2.52c.12.17 1.71 2.6 4.13 3.65.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.1-.22-.16-.47-.28z"/>
        </svg>
      ),
      action: () => {
        const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(fullShareText)}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
      },
    },
    {
      name: "Messages",
      color: "bg-[#ebe3d6] text-[#2a2521] group-hover:bg-[#9c4a2f] group-hover:text-[#fbf8f1]",
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12zM7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/>
        </svg>
      ),
      action: () => {
        // sms link works natively on mobile devices
        const isIOS = typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent);
        const smsUrl = isIOS
          ? `sms:&body=${encodeURIComponent(fullShareText)}`
          : `sms:?body=${encodeURIComponent(fullShareText)}`;
        window.location.href = smsUrl;
      },
    },
    {
      name: "Facebook",
      color: "bg-[#ebe3d6] text-[#2a2521] group-hover:bg-[#9c4a2f] group-hover:text-[#fbf8f1]",
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      action: () => {
        const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(text)}`;
        window.open(fbUrl, "_blank", "width=600,height=500,noopener,noreferrer");
      },
    },
    {
      name: "Instagram",
      color: "bg-[#ebe3d6] text-[#2a2521] group-hover:bg-[#9c4a2f] group-hover:text-[#fbf8f1]",
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      ),
      action: () => {
        // Instagram doesn't support direct web share URLs with parameters,
        // so we copy link to clipboard and direct user to Instagram
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          navigator.clipboard.writeText(shareUrl).then(() => {
            toast.success("Link copied, paste it on Instagram");
            setTimeout(() => {
              window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
            }, 600);
          });
        }
      },
    },
    {
      name: "X (Twitter)",
      color: "bg-[#ebe3d6] text-[#2a2521] group-hover:bg-[#9c4a2f] group-hover:text-[#fbf8f1]",
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      action: () => {
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
        window.open(twitterUrl, "_blank", "width=600,height=500,noopener,noreferrer");
      },
    },
    {
      name: "Telegram",
      color: "bg-[#ebe3d6] text-[#2a2521] group-hover:bg-[#9c4a2f] group-hover:text-[#fbf8f1]",
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 0 0-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
        </svg>
      ),
      action: () => {
        const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
        window.open(tgUrl, "_blank", "noopener,noreferrer");
      },
    },
  ];

  const modal = (
    <div
      className="fixed inset-0 z-[10000] bg-[#2a2521]/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#fbf8f1] border border-[rgba(42,37,33,0.13)] rounded-t-3xl sm:rounded-3xl p-5 md:p-6 shadow-[0_30px_60px_-30px_rgba(70,48,25,0.55)] flex flex-col gap-5 text-[#2a2521] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(42,37,33,0.13)] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#f3ede3] text-[#9c4a2f] flex items-center justify-center border border-[rgba(42,37,33,0.13)]">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-[family-name:var(--font-newsreader)] text-xl leading-tight text-[#2a2521]">Share</h3>
              <p className="text-xs text-[#7b7166]">Choose an app to share instantly</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f3ede3] hover:bg-[#ebe3d6] text-[#2a2521] flex items-center justify-center transition-colors"
            title="Close"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Channels grid */}
        <div>
          <p className="text-[11px] font-medium text-[#9c4a2f] uppercase tracking-[0.18em] mb-3">
            Share to apps
          </p>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {shareChannels.map((ch) => (
              <button
                key={ch.name}
                type="button"
                onClick={ch.action}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#f3ede3] hover:bg-[#ebe3d6] border border-[rgba(42,37,33,0.13)] transition-all group active:scale-95"
              >
                <div
                  className={`w-12 h-12 rounded-full ${ch.color} flex items-center justify-center transition-colors`}
                >
                  {ch.icon}
                </div>
                <span className="text-xs font-medium text-[#2a2521] text-center truncate max-w-full">
                  {ch.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Native system share (if supported) */}
        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-full bg-transparent hover:bg-[#2a2521] text-[#2a2521] hover:text-[#fbf8f1] border border-[rgba(42,37,33,0.28)] hover:border-[#2a2521] text-sm font-medium transition-colors active:scale-[0.98]"
          >
            <Smartphone className="w-4 h-4" />
            <span>More apps (system share)</span>
          </button>
        )}

        {/* Copy link */}
        <div>
          <p className="text-[11px] font-medium text-[#9c4a2f] uppercase tracking-[0.18em] mb-2">
            Or copy link
          </p>
          <div className="flex items-center gap-2 p-1.5 bg-[#f3ede3] border border-[rgba(42,37,33,0.13)] rounded-full">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="bg-transparent flex-1 min-w-0 text-xs text-[#2a2521] px-3 py-1.5 outline-none select-all truncate"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors shrink-0 bg-[#2a2521] hover:bg-[#9c4a2f] text-[#fbf8f1]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Rendered on <body> so it is never trapped inside a transformed/clipped parent (e.g. the opening book).
  return typeof document !== "undefined" ? createPortal(modal, document.body) : modal;
}
