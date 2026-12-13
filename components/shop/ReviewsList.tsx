"use client";

import { useState } from "react";
import { Star, ThumbsUp, BadgeCheck, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  images: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
  user: { name?: string; image?: string };
}

export default function ReviewsList({
  reviews,
  productSlug,
}: {
  reviews: Review[];
  productSlug: string;
}) {
  const [voted, setVoted] = useState<Set<string>>(new Set());
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>(
    reviews.reduce((acc, r) => ({ ...acc, [r.id]: r.helpfulCount }), {})
  );

  async function markHelpful(reviewId: string) {
    if (voted.has(reviewId)) return;

    setVoted((prev) => new Set(prev).add(reviewId));
    setCounts((prev) => ({ ...prev, [reviewId]: (prev[reviewId] || 0) + 1 }));

    await fetch(`/api/products/${productSlug}/reviews/${reviewId}/helpful`, {
      method: "POST",
    });
  }

  if (reviews.length === 0) {
    return (
      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-8 text-center">
        <Star className="w-10 h-10 text-[#9995AD] mx-auto mb-3" />
        <p className="text-[#C9C6D6]">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div
          key={review.id}
          className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center">
                <span className="text-[#C8FF1F] text-sm font-bold">
                  {review.user.name?.[0] || "U"}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#C9C6D6] text-sm font-medium">
                    {review.user.name || "Anonymous"}
                  </span>
                  {review.isVerifiedPurchase && (
                    <span className="flex items-center gap-0.5 text-[#C8FF1F] text-xs">
                      <BadgeCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-[#C9C6D6] text-xs">
                  {formatDate(new Date(review.createdAt))}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= review.rating
                      ? "text-[#C8FF1F] fill-current"
                      : "text-[#9995AD]"
                  }`}
                />
              ))}
            </div>
          </div>

          {review.title && (
            <p className="text-[#C9C6D6] font-medium text-sm mb-1">{review.title}</p>
          )}
          {review.body && (
            <p className="text-[#C9C6D6] text-sm leading-relaxed">{review.body}</p>
          )}

          {review.images.length > 0 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
              {review.images.map((img, i) => {
                const isVideo = img.toLowerCase().match(/\.(mp4|webm|ogg|mov)$/);
                return (
                  <button type="button" onClick={() => setSelectedMedia(img)} key={i} className="shrink-0 cursor-pointer block hover:opacity-80 transition-opacity">
                    {isVideo ? (
                      <video
                        src={img}
                        className="w-16 h-16 rounded-lg object-cover border border-[rgba(201,198,214,0.14)]"
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={img}
                        alt={`Review media ${i + 1}`}
                        className="w-16 h-16 rounded-lg object-cover border border-[rgba(201,198,214,0.14)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <button
            onClick={() => markHelpful(review.id)}
            disabled={voted.has(review.id)}
            className={`flex items-center gap-1.5 mt-4 text-xs transition-colors ${
              voted.has(review.id)
                ? "text-[#C8FF1F]"
                : "text-[#C9C6D6] hover:text-[#C9C6D6]"
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${voted.has(review.id) ? "fill-current" : ""}`} />
            Helpful ({counts[review.id] || 0})
          </button>
        </div>
      ))}
    
      {selectedMedia && (
        <div className="fixed inset-0 z-[9999] bg-[#161A35]/95 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-4 right-4 text-[#C9C6D6] hover:text-[#C8FF1F] z-50 p-2 transition-colors" onClick={() => setSelectedMedia(null)}>
            <X className="w-8 h-8" />
          </button>
          <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.toLowerCase().match(/\.(mp4|webm|ogg|mov)$/) ? (
              <video src={selectedMedia} controls autoPlay className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" />
            ) : (
              <img src={selectedMedia} alt="Review media" className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}