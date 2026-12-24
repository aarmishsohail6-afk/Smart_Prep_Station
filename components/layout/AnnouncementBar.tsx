"use client";

import { Truck, Tag, BookOpen } from "lucide-react";
import FreeShippingText from "@/components/shared/FreeShippingText";

const ANNOUNCEMENTS = [
  { icon: Truck, text: "FREE_SHIPPING" },
  { icon: Tag, text: "New customers get 10% off — use code SMART10" },
  { icon: BookOpen, text: "Latest AKU-EB past papers available now" },
];

export default function AnnouncementBar() {
  return (
    <div className="bg-[#2a2521] border-b border-[rgba(42, 37, 33, 0.12)] text-[#fbf8f1] overflow-hidden h-9 flex items-center relative">
      <div className="flex animate-marquee whitespace-nowrap">
        {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map(
          ({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-center gap-2 mx-8 shrink-0">
              <Icon className="w-3.5 h-3.5 text-[#fbf8f1]" />
              <span className="text-xs font-semibold">
                {text === "FREE_SHIPPING" ? (
                  <FreeShippingText template="Free delivery on orders above {amount}" fallback="Cash on delivery across Pakistan" />
                ) : (
                  text
                )}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}