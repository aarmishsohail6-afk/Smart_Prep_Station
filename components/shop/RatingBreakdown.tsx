"use client";

import { Star } from "lucide-react";

interface Props {
  avgRating: number;
  totalPriceReviews: number;
  breakdown: Record<number, number>;
}

export default function RatingBreakdown({ avgRating, totalPriceReviews, breakdown }: Props) {
  return (
    <div className="bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] rounded-2xl p-6">
      <div className="flex items-center gap-6 flex-wrap">
        {/* Average */}
        <div className="text-center">
          <p className="text-4xl font-bold text-[#2a2521]">{avgRating.toFixed(1)}</p>
          <div className="flex items-center gap-0.5 justify-center mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= Math.round(avgRating)
                    ? "text-[#9c4a2f] fill-current"
                    : "text-[#7b7166]"
                }`}
              />
            ))}
          </div>
          <p className="text-[#2a2521] text-xs mt-1">{totalPriceReviews} reviews</p>
        </div>

        {/* Bars */}
        <div className="flex-1 min-w-[200px] space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = breakdown[star] || 0;
            const percentage = totalPriceReviews > 0 ? (count / totalPriceReviews) * 100 : 0;

            return (
              <div key={star} className="flex items-center gap-2">
                <span className="text-[#2a2521] text-xs w-3">{star}</span>
                <Star className="w-3 h-3 text-[#9c4a2f] fill-current shrink-0" />
                <div className="flex-1 h-2 bg-[#ebe3d6] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#9c4a2f] rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-[#2a2521] text-xs w-8 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}