"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { ChevronRight, LogOut, BookOpen } from "lucide-react";

const baseLinks = [
  { href: "/account/profile", label: "Profile", num: "I" },
  { href: "/account/password", label: "Change Password", num: "II" },
  { href: "/account/addresses", label: "Addresses", num: "III" },
  { href: "/account/orders", label: "My Orders", num: "IV" },
  { href: "/account/wishlist", label: "Wishlist", num: "V" },
];

export default function AccountSidebar({
  user,
}: {
  user?: { name: string | null; email: string | null };
}) {
  const pathname = usePathname();
  const [isAffiliate, setIsAffiliate] = useState(false);

  useEffect(() => {
    fetch("/api/affiliate/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) setIsAffiliate(true);
      })
      .catch(() => {});
  }, []);

  const links = [...baseLinks];
  if (isAffiliate) links.push({ href: "/affiliate/dashboard", label: "Affiliate Portal", num: "VI" });

  const display = user?.name?.trim() || user?.email?.split("@")[0] || "Reader";
  const initial = display.charAt(0).toUpperCase();

  return (
    <aside>
      <Link href="/account" className="acct-id" aria-label="Account overview">
        <span className="acct-ribbon" aria-hidden="true" />
        <span className="acct-avatar" aria-hidden="true">{initial}</span>
        <span style={{ minWidth: 0 }}>
          <span className="nm" style={{ display: "block" }}>{display}</span>
          {user?.email && <span className="em" style={{ display: "block" }}>{user.email}</span>}
        </span>
      </Link>

      <nav className="acct-nav" aria-label="Account sections">
        <p className="eyebrow toc" style={{ color: "var(--dim)" }}>Contents</p>
        <Link
          href="/account"
          className="acct-link"
          aria-current={pathname === "/account" ? "page" : undefined}
        >
          <span className="num"><BookOpen size={16} /></span>
          <span>Overview</span>
          <ChevronRight size={16} className="chev" />
        </Link>
        {links.map(({ href, label, num }) => (
          <Link
            key={href}
            href={href}
            className="acct-link"
            aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}
          >
            <span className="num">{num}.</span>
            <span>{label}</span>
            <ChevronRight size={16} className="chev" />
          </Link>
        ))}

        <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="acct-link out">
          <span className="num"><LogOut size={15} /></span>
          <span>Sign Out</span>
          <ChevronRight size={16} className="chev" />
        </button>
      </nav>
    </aside>
  );
}
