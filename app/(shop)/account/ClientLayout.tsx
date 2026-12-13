"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import AccountSidebar from "@/components/shared/AccountSidebar";
import "./account.css";

interface HeroCopy {
  eyebrow: string;
  lead: string;
  accent: string;
  sub: string;
}

function heroFor(pathname: string, firstName: string): HeroCopy {
  if (pathname === "/account/profile")
    return { eyebrow: "Profile", lead: "Your", accent: " details.", sub: "The name and number we use for your orders and deliveries." };
  if (pathname === "/account/password")
    return { eyebrow: "Security", lead: "Keep it", accent: " secure.", sub: "Choose a strong password that you don’t use anywhere else." };
  if (pathname === "/account/addresses")
    return { eyebrow: "Delivery", lead: "Saved", accent: " addresses.", sub: "Where your study materials get delivered." };
  if (pathname.startsWith("/account/orders/"))
    return { eyebrow: "Receipt", lead: "Order", accent: " details.", sub: "Everything about this order, from payment to delivery." };
  if (pathname === "/account/orders")
    return { eyebrow: "Purchases", lead: "Your", accent: " orders.", sub: "Track what’s on its way and revisit past purchases." };
  if (pathname === "/account/wishlist")
    return { eyebrow: "Saved for later", lead: "Your", accent: " wishlist.", sub: "Papers, notes and booklets you’ve set aside." };
  return {
    eyebrow: "Your account",
    lead: firstName ? `Welcome back, ` : "Welcome",
    accent: firstName ? `${firstName}.` : "back.",
    sub: "Your study desk: orders, saved items and delivery details, all in one place.",
  };
}

export default function ClientLayout({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string | null; email: string | null };
}) {
  const pathname = usePathname();
  const isIndex = pathname === "/account";
  const firstName = (user.name || "").trim().split(/\s+/)[0] || "";
  const hero = heroFor(pathname, firstName);

  return (
    <div className="acct-wrap">
      <div className="acct">
        {!isIndex && (
          <Link href="/account" className="acct-back sub-page">
            <ChevronLeft size={16} /> Account
          </Link>
        )}

        <header className="acct-hero acct-in">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1>
            {hero.lead} <em>{hero.accent}</em>
          </h1>
          <p className="sub">{hero.sub}</p>
        </header>

        <div className="acct-grid">
          <div className={`acct-side acct-in ${isIndex ? "" : "hide-sm"}`} style={{ ["--d" as string]: 1 }}>
            <AccountSidebar user={user} />
          </div>
          <main className="acct-main acct-in" style={{ ["--d" as string]: 2 }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
