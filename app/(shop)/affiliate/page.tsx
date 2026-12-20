"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, Percent, Clock, BarChart2, Share2, ShoppingBag, Coins } from "lucide-react";
import "@/app/(shop)/marginalia-pages.css";
import "./affiliate.css";

const FAQ_ITEMS = [
  {
    question: "When and how do I receive my payouts?",
    answer:
      "Payouts are processed every month for the previous month's confirmed commissions. Once your balance reaches the minimum threshold, we transfer directly to the bank account you provided during registration.",
  },
  {
    question: "Who is eligible to join the affiliate program?",
    answer:
      "Anyone with a Smart Prep Station account can apply. There are no minimum follower or sales requirements — students, educators, content creators, and resellers are all welcome.",
  },
  {
    question: "What is the 14-day cookie window?",
    answer:
      "When someone clicks your referral link, a tracking cookie is placed in their browser for 14 days. If they purchase that specific product anytime within that window you earn the commission, even if they leave and come back later.",
  },
];

const BENEFITS = [
  { icon: Percent, title: "2.5% commission", desc: "Earn 2.5% on the total order value of every purchase made through your referral link — no caps, no limits." },
  { icon: Clock, title: "14-day cookie window", desc: "Your referral link stays active for 14 days, so you get credit even if the buyer takes their time before checking out." },
  { icon: BarChart2, title: "A live dashboard", desc: "Track clicks, conversions, and earnings as they happen. Full transparency, always." },
];

const STEPS = [
  { icon: Share2, title: "Share a product", desc: "Get your unique affiliate link for any product on Smart Prep Station and share it on social media, WhatsApp, or your blog." },
  { icon: ShoppingBag, title: "Someone buys", desc: "When someone clicks your link and places an order within 14 days, the sale is attributed to you automatically." },
  { icon: Coins, title: "You earn 2.5%", desc: "Once the order is delivered, your commission is confirmed and added to your withdrawable balance." },
];

function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <div className="sp-card sp-acc">
      {FAQ_ITEMS.map((item, i) => (
        <div key={i} className={`sp-acc-item ${openIndex === i ? "open" : ""}`}>
          <button type="button" onClick={() => setOpenIndex(openIndex === i ? null : i)} aria-expanded={openIndex === i}>
            <span>{item.question}</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <div className="sp-acc-body">
            <div>
              <p>{item.answer}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AffiliateLandingPage() {
  const { data: session } = useSession();
  const [isAffiliate, setIsAffiliate] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(false);

  useEffect(() => {
    if (!session?.user) return;
    const checkAffiliate = async () => {
      setChecking(true);
      try {
        const res = await fetch("/api/affiliate/me");
        if (res.ok) {
          const data = await res.json();
          if (data?.data?.id) setIsAffiliate(true);
        }
      } catch {
        // silently ignore – just show the register CTA
      } finally {
        setChecking(false);
      }
    };
    checkAffiliate();
  }, [session]);

  const ctaHref = isAffiliate ? "/affiliate/dashboard" : "/affiliate/register";
  const ctaLabel = isAffiliate ? "Go to my dashboard" : "Join now — it’s free";

  return (
    <div className="sp-page">
      {/* Hero */}
      <section className="af-hero">
        <p className="sp-eyebrow">Affiliate program</p>
        <h1 className="sp-h1">
          Earn with every <em>referral</em>.
        </h1>
        <p className="sp-lead">
          Share Smart Prep Station with your audience and earn a <strong>2.5% commission</strong> on every successful order placed through your unique link — automatically, every month.
        </p>
        <div className="af-cta">
          {checking ? (
            <div className="af-skel" />
          ) : (
            <Link href={ctaHref} className="af-btn">{ctaLabel}</Link>
          )}
          {!isAffiliate && (
            <Link href="#how-it-works" className="sp-link">See how it works</Link>
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="af-sec">
        <div className="af-grid3">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="sp-card af-feature">
              <span className="af-ico"><Icon className="w-5 h-5" strokeWidth={1.6} /></span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="af-sec">
        <div className="af-sec-head">
          <p className="sp-eyebrow">Three simple steps</p>
          <h2>How it <em>works</em></h2>
        </div>
        <div className="af-grid3">
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="sp-card af-step">
              <span className="af-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <span className="af-ico"><Icon className="w-5 h-5" strokeWidth={1.6} /></span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="af-sec">
        <div className="af-sec-head">
          <p className="sp-eyebrow">Questions, answered</p>
          <h2>Before you <em>join</em></h2>
          <p>Everything you need to know before joining.</p>
        </div>
        <div className="af-faq"><FAQAccordion /></div>
      </section>

      {/* Bottom CTA */}
      <section className="af-sec">
        <div className="sp-card af-cta-card">
          <p className="sp-eyebrow">Ready when you are</p>
          <h2>Ready to start <em>earning</em>?</h2>
          <p>Join the affiliates already earning with Smart Prep Station. It takes less than two minutes to sign up.</p>
          {checking ? <div className="af-skel" /> : <Link href={ctaHref} className="af-btn">{ctaLabel}</Link>}
        </div>
      </section>
    </div>
  );
}
