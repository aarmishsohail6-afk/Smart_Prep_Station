"use client";
import { useState } from "react";
import { Mail, ExternalLink } from "lucide-react";

const TEMPLATES = [
  { key: "welcome", label: "Welcome Email" },
  { key: "verify-email", label: "Verify Email" },
  { key: "password-reset", label: "Password Reset" },
  { key: "order-confirmation", label: "Order Confirmation" },
  { key: "order-status", label: "Order Status Update" },
  { key: "shipping-notification", label: "Shipping Notification" },
  { key: "newsletter-welcome", label: "Newsletter Welcome" },
  { key: "abandoned-cart", label: "Abandoned Cart" },
  { key: "affiliate-commission", label: "Affiliate Commission" },
  { key: "affiliate-withdrawal-paid", label: "Affiliate Withdrawal Paid" },
];
export default function EmailPreviewPage() {
  const [selected, setSelected] = useState(TEMPLATES[0].key);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2a2521]">Email Templates</h1>
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.key}
            onClick={() => setSelected(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selected === t.key
                ? "bg-[#2a2521] text-[#f3ede3]"
                : "bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[rgba(42,37,33,0.14)]">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#9c4a2f]" />
            <span className="text-[#2a2521] text-sm font-medium">
              {TEMPLATES.find((t) => t.key === selected)?.label}
            </span>
          </div>
          {/* ✅ Fixed: attributes were outside the <a> tag */}
          <a
            href={`/api/admin/emails/preview/${selected}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[#2a2521] hover:text-[#9c4a2f] text-xs transition-colors"
          >
            Open in new tab <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <iframe
          key={selected}
          src={`/api/admin/emails/preview/${selected}`}
          className="w-full h-[700px] bg-[#fbf8f1]"
          title="Email preview"
        />
      </div>
    </div>
  );
}