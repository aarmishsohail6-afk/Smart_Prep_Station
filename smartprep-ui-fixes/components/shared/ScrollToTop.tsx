"use client";

import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const isProductPage = pathname?.startsWith("/products/");

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 300);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className={`fab-top fixed bottom-[84px] right-4 md:bottom-24 md:right-5 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#fbf8f1] hover:bg-[#ebe3d6] border border-[rgba(42,37,33,0.13)] hover:border-[#9c4a2f] text-[#2a2521] hover:text-[#9c4a2f] shadow-[0_10px_24px_-12px_rgba(70,48,25,0.5)] items-center justify-center transition-colors duration-150 active:scale-[0.97] ${
        isProductPage ? "hidden md:flex" : "flex"
      }`}
    >
      <ArrowUp className="w-4 h-4" strokeWidth={1.75} />
    </button>
  );
}
