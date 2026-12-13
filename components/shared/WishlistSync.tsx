"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useWishlistStore } from "@/store/wishlist";

export default function WishlistSync() {
  const { data: session, status } = useSession();
  const items = useWishlistStore((state) => state.items);
  const mergeToDb = useWishlistStore((state) => state.mergeToDb);
  const hasMerged = useRef(false);

  useEffect(() => {
    console.log("WishlistSync check:", { status, hasUser: !!session?.user, itemsCount: items.length, hasMerged: hasMerged.current });

    if (status === "authenticated" && session?.user && !hasMerged.current) {
      console.log("Triggering merge with items:", items);
      hasMerged.current = true;
      mergeToDb();
    }
    if (status === "unauthenticated") {
      hasMerged.current = false;
    }
  }, [status, session, items, mergeToDb]);

  return null;
}