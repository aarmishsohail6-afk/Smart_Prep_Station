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
      className={`fab-top fixed bottom-[84px] right-4 md:bottom-24 md:right-5 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#1D2244] hover:bg-[#252B54] border border-[rgba(201,198,214,0.14)] hover:border-[#C8FF1F] text-[#C9C6D6] hover:text-[#C8FF1F] items-center justify-center transition-colors duration-150 active:scale-[0.97] ${
        isProductPage ? "hidden md:flex" : "flex"
      }`}
    >
      <ArrowUp className="w-4 h-4" strokeWidth={1.75} />
    </button>
  );
}
