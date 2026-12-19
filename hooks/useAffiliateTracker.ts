"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import Cookies from "js-cookie";

import { AFFILIATE_COOKIE_KEY as COOKIE_KEY, AFFILIATE_COOKIE_DAYS as COOKIE_DAYS } from "@/lib/affiliate-config";

export function useAffiliateTracker() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (!ref) return;

    // Which product was referred: /products/<slug>?ref=CODE, or the catalogue's /products?open=<slug>&ref=CODE
    let slug: string | null = null;
    const pathParts = pathname.split("/");
    if (pathParts[1] === "products" && pathParts[2]) slug = pathParts[2];
    else if (pathParts[1] === "products") slug = searchParams.get("open");

    // Commission is only ever earned on the referred product, so a link without one sets nothing.
    // (The catalogue removes ?open= right after opening the book; that must not wipe the cookie.)
    if (!slug) return;

    // CODE:SLUG:TIMESTAMP, so the server can also enforce the cookie window
    Cookies.set(COOKIE_KEY, `${ref}:${slug}:${Date.now()}`, { expires: COOKIE_DAYS, sameSite: "lax" });

    // Fire-and-forget click tracking
    fetch("/api/affiliate/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: ref, slug }),
    }).catch(() => {});
  }, [searchParams, pathname]);
}

export function getAffiliateRefFromCookie(): string | undefined {
  return Cookies.get(COOKIE_KEY);
}

export function clearAffiliateRef() {
  Cookies.remove(COOKIE_KEY);
}

