"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Star,
  Check,
  X,
  Loader2,
  MessageSquare,
  ShoppingBag,
  RotateCcw,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  images: string[];
  createdAt: string;
  isApproved: boolean;
  isRejected: boolean;
  isVerifiedPurchase: boolean;
  user: { name?: string; email: string };
  product: {
    name: string;
    slug: string;
    media: { url: string }[];
  };
}

type Tab = "pending" | "approved" | "rejected";

const TABS: { key: Tab; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("pending");
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
  }, [tab]);

  async function fetchReviews() {
    setIsLoading(true);
    const res = await fetch(`/api/admin/reviews?status=${tab}`);
    const data = await res.json();
    if (data.success) setReviews(data.data);
    setIsLoading(false);
  }

  async function handleAction(id: string, action: "approve" | "reject") {
    setProcessingId(id);
    await fetch(`/api/admin/reviews/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setReviews((prev) => prev.filter((r) => r.id !== id));
    setProcessingId(null);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2a2521]">Reviews</h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium capitalize transition-colors ${
              tab === t.key
                ? "bg-[#2a2521] text-[#f3ede3]"
                : "bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-16 text-center">
          <MessageSquare className="w-12 h-12 text-[#2a2521] mx-auto mb-3" />
          <p className="text-[#2a2521]">No {tab} reviews.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden"
            >
              {/* Product row */}
              <div className="flex items-center gap-3 px-5 py-3 bg-[#fbf8f1]/50 border-b border-[rgba(42,37,33,0.14)]">
                {review.product.media[0] && (
                  <img
                    src={review.product.media[0].url}
                    alt={review.product.name}
                    className="w-10 h-10 rounded-lg object-cover border border-[rgba(42,37,33,0.14)]"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products?open=${review.product.slug}`}
                    target="_blank"
                    className="text-[#9c4a2f] text-sm font-medium hover:underline truncate block"
                  >
                    {review.product.name}
                  </Link>
                </div>
                {review.isVerifiedPurchase && (
                  <span className="flex items-center gap-1 text-[#9c4a2f] text-xs bg-[#9c4a2f]/10 px-2 py-0.5 rounded-full shrink-0">
                    <ShoppingBag className="w-3 h-3" /> Verified Purchase
                  </span>
                )}
              </div>

              {/* Review content */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-[#9c4a2f]/10 rounded-full flex items-center justify-center">
                      <span className="text-[#9c4a2f] text-sm font-bold">
                        {review.user.name?.[0] || "U"}
                      </span>
                    </div>
                    <div>
                      <p className="text-[#2a2521] text-sm font-medium">
                        {review.user.name || "Anonymous"}
                      </p>
                      <p className="text-[#2a2521] text-xs">{review.user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= review.rating
                            ? "text-[#9c4a2f] fill-current"
                            : "text-[#2a2521]"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {review.title && (
                  <p className="text-[#2a2521] font-medium text-sm mb-1">
                    {review.title}
                  </p>
                )}
                {review.body && (
                  <p className="text-[#2a2521] text-sm leading-relaxed mb-3">
                    {review.body}
                  </p>
                )}

                {/* Review images */}
                {review.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {review.images.map((img, i) => (
                      <a
                        key={i}
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={img}
                          alt={`Review image ${i + 1}`}
                          className="w-16 h-16 rounded-lg object-cover border border-[rgba(42,37,33,0.14)] hover:border-[#9c4a2f] transition-colors"
                        />
                      </a>
                    ))}
                  </div>
                )}

                <p className="text-[#2a2521] text-xs mb-4">
                  Submitted {formatDate(new Date(review.createdAt))}
                </p>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap">
                  {tab !== "approved" && (
                    <button
                      onClick={() => handleAction(review.id, "approve")}
                      disabled={processingId === review.id}
                      className="flex items-center gap-1.5 bg-[#9c4a2f]/10 text-[#9c4a2f] hover:bg-[#9c4a2f]/10 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {processingId === review.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      Approve
                    </button>
                  )}
                  {tab !== "rejected" && (
                    <button
                      onClick={() => handleAction(review.id, "reject")}
                      disabled={processingId === review.id}
                      className="flex items-center gap-1.5 bg-red-500/10 text-red-700 hover:bg-red-500/20 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {processingId === review.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <X className="w-3.5 h-3.5" />
                      )}
                      Reject
                    </button>
                  )}
                  {tab === "rejected" && (
                    <button
                      onClick={() => handleAction(review.id, "approve")}
                      disabled={processingId === review.id}
                      className="flex items-center gap-1.5 bg-[#2a2521]/10 text-[#2a2521] hover:bg-[#2a2521]/20 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {processingId === review.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="w-3.5 h-3.5" />
                      )}
                      Restore
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}