"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import Cookies from "js-cookie";

const COOKIE_KEY = "affiliate_ref";
const COOKIE_DAYS = 30;

export function useAffiliateTracker() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (!ref) return;

    // Extract product slug if they are on a product page
    let slug = "storewide";
    const pathParts = pathname.split("/");
    if (pathParts[1] === "products" && pathParts[2]) {
      slug = pathParts[2];
    }

    // Save as CODE:SLUG so we know EXACTLY which product they clicked
    const cookieValue = `${ref}:${slug}`;
    Cookies.set(COOKIE_KEY, cookieValue, { expires: COOKIE_DAYS, sameSite: "lax" });

    // Fire-and-forget click tracking
    fetch("/api/affiliate/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: ref }),
    }).catch(() => {});
  }, [searchParams, pathname]);
}

export function getAffiliateRefFromCookie(): string | undefined {
  return Cookies.get(COOKIE_KEY);
}

export function clearAffiliateRef() {
  Cookies.remove(COOKIE_KEY);
}

