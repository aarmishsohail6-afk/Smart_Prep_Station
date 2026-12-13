"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart";

export default function CartSync() {
  const { status } = useSession();
  const syncToDb = useCartStore((state) => state.syncToDb);
  const hasSynced = useRef(false);

  useEffect(() => {
    if (status === "authenticated" && !hasSynced.current) {
      hasSynced.current = true;
      syncToDb();
    }
    if (status === "unauthenticated") {
      hasSynced.current = false;
      useCartStore.setState({ isSynced: false });
    }
  }, [status, syncToDb]);

  return null;
}