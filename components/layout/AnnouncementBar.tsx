"use client";

import { Truck, Tag, BookOpen } from "lucide-react";

const ANNOUNCEMENTS = [
  { icon: Truck, text: "Free delivery on orders above PKR 5,000" },
  { icon: Tag, text: "New customers get 10% off — use code SMART10" },
  { icon: BookOpen, text: "Latest AKU-EB past papers in stock now" },
];

export default function AnnouncementBar() {
  return (
    <div className="bg-[#C9C6D6] border-b border-[rgba(22,26,53,0.12)] text-[#161A35] overflow-hidden h-9 flex items-center relative">
      <div className="flex animate-marquee whitespace-nowrap">
        {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map(
          ({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-center gap-2 mx-8 shrink-0">
              <Icon className="w-3.5 h-3.5 text-[#161A35]" />
              <span className="text-xs font-semibold">{text}</span>
            </div>
          )
        )}
      </div>
    </div>
  );
}