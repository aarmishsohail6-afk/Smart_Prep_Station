'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, DollarSign, Clock, BarChart2, CheckCircle, Share2, ShoppingBag, Users, TrendingUp, Star } from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'When and how do I receive my payouts?',
    answer:
      'Payouts are processed every month for the previous month\'s confirmed commissions. Once your balance reaches the minimum threshold, we transfer directly to the bank account you provided during registration.',
  },
  {
    question: 'Who is eligible to join the affiliate program?',
    answer:
      'Anyone with a SmartPrep Station account can apply. There are no minimum follower or sales requirements — students, educators, content creators, and resellers are all welcome.',
  },
  {
    question: 'What is the 30-day cookie window?',
    answer:
      'When someone clicks your referral link, a tracking cookie is placed in their browser for 30 days. If they purchase that specific product anytime within that window you earn the commission, even if they leave and come back later.',
  },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <div className="space-y-3 w-full">
      {FAQ_ITEMS.map((item, i) => (
        <div
          key={i}
          className="rounded-xl border border-[rgba(201,198,214,0.14)] bg-[#1D2244] overflow-hidden"
        >
          <button
            onClick={() => toggle(i)}
            className="w-full flex items-center justify-between px-6 py-4 text-left text-[#C9C6D6] font-medium hover:bg-[rgba(255,255,255,0.04)] transition-colors"
          >
            <span>{item.question}</span>
            {openIndex === i ? (
              <ChevronUp className="w-5 h-5 text-[#C8FF1F] flex-shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#C9C6D6] flex-shrink-0" />
            )}
          </button>
          {openIndex === i && (
            <div className="px-6 pb-5 text-[#C9C6D6] text-sm leading-relaxed border-t border-[rgba(201,198,214,0.14)]">
              <p className="pt-4">{item.answer}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function AffiliateLandingPage() {
  const { data: session } = useSession();
  const [isAffiliate, setIsAffiliate] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(false);

  useEffect(() => {
    if (!session?.user) return;

    const checkAffiliate = async () => {
      setChecking(true);
      try {
        const res = await fetch('/api/affiliate/me');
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

  const ctaHref = isAffiliate ? '/affiliate/dashboard' : '/affiliate/register';
  const ctaLabel = isAffiliate ? 'Go to My Dashboard' : 'Join Now — It is Free →';

  return (
    <main className="min-h-screen bg-[#161A35] text-[#C9C6D6]">
      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden px-6 pt-24 pb-20 flex flex-col items-center text-center">
        {/* decorative glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-[600px] h-[600px] rounded-full bg-[#C8FF1F] opacity-[0.04] blur-3xl" />
        </div>

        <span className="mb-4 inline-block rounded-full border border-[rgba(201,198,214,0.14)] bg-[rgba(247,255,0,0.08)] px-4 py-1.5 text-xs font-semibold tracking-widest text-[#C8FF1F] uppercase">
          Affiliate Program
        </span>

        <h1 className="relative max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
          Earn With Every{' '}
          <span className="text-[#C8FF1F]">Referral</span>
        </h1>

        <p className="relative mt-6 max-w-xl text-[#C9C6D6] text-lg leading-relaxed">
          Share SmartPrep Station with your audience and earn a{' '}
          <strong className="text-[#C9C6D6]">2.5% commission</strong> on every
          successful order placed through your unique link — automatically,
          every month.
        </p>

        <div className="relative mt-10 flex flex-col sm:flex-row gap-4 items-center">
          {checking ? (
            <div className="h-12 w-52 rounded-xl bg-[#1D2244] animate-pulse" />
          ) : (
            <Link
              href={ctaHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8FF1F] px-10 py-5 text-lg font-extrabold tracking-wide text-[#161A35] shadow-lg hover:brightness-110 active:scale-95 transition-all"
            >
              {ctaLabel}
            </Link>
          )}
          {!isAffiliate && (
            <Link
              href="#how-it-works"
              className="text-sm text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors underline underline-offset-4"
            >
              See how it works
            </Link>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* BENEFIT CARDS                                                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: <DollarSign className="w-7 h-7 text-[#C8FF1F]" />,
              title: '2.5% Commission',
              desc: 'Earn 2.5% on the total order value of every purchase made through your referral link — no caps, no limits.',
            },
            {
              icon: <Clock className="w-7 h-7 text-[#C8FF1F]" />,
              title: '30-Day Cookie Window',
              desc: 'Your referral link stays active for 30 days, so you get credit even if the buyer takes their time before checking out.',
            },
            {
              icon: <BarChart2 className="w-7 h-7 text-[#C8FF1F]" />,
              title: 'Real-Time Dashboard',
              desc: 'Track clicks, conversions, and earnings in a live dashboard. Full transparency, always.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-[rgba(201,198,214,0.14)] bg-[#1D2244] p-8 flex flex-col gap-4 hover:border-[rgba(201,198,214,0.14)] transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-[rgba(247,255,0,0.1)] flex items-center justify-center">
                {card.icon}
              </div>
              <h3 className="text-lg font-bold text-[#C9C6D6]">{card.title}</h3>
              <p className="text-[#C9C6D6] text-sm leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

            {/* ------------------------------------------------------------------ */}
      {/* HOW IT WORKS                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section id="how-it-works" className="pt-24 bg-[#161A35]">
        <div className="mx-auto max-w-5xl px-6 mb-16">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-[#C9C6D6]">How It Works</h2>
            <p className="mt-3 text-[#C9C6D6]">Three simple steps to start earning</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="relative rounded-2xl bg-[#1D2244] p-8 pt-12 flex flex-col items-center text-center border border-[rgba(201,198,214,0.14)]">
              <div className="absolute -top-4 w-8 h-8 rounded-full bg-[#C8FF1F] text-[#161A35] flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div className="mb-6 p-3 rounded-xl border border-[rgba(201,198,214,0.14)] text-[#C8FF1F]">
                <Share2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#C9C6D6] mb-3">Share a Product</h3>
              <p className="text-[#C9C6D6] text-sm leading-relaxed">
                Get your unique affiliate link for any product on SmartPrep Station and share it on your social media, WhatsApp, or blog.
              </p>
            </div>

            {/* Card 2 */}
            <div className="relative rounded-2xl bg-[#1D2244] p-8 pt-12 flex flex-col items-center text-center border border-[rgba(201,198,214,0.14)]">
              <div className="absolute -top-4 w-8 h-8 rounded-full bg-[#C8FF1F] text-[#161A35] flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div className="mb-6 p-3 rounded-xl border border-[rgba(201,198,214,0.14)] text-[#C8FF1F]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#C9C6D6] mb-3">Someone Buys</h3>
              <p className="text-[#C9C6D6] text-sm leading-relaxed">
                When someone clicks your link and places an order within 30 days, the sale is attributed to you automatically.
              </p>
            </div>

            {/* Card 3 */}
            <div className="relative rounded-2xl bg-[#1D2244] p-8 pt-12 flex flex-col items-center text-center border border-[rgba(201,198,214,0.14)]">
              <div className="absolute -top-4 w-8 h-8 rounded-full bg-[#C8FF1F] text-[#161A35] flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div className="mb-6 p-3 rounded-xl border border-[rgba(201,198,214,0.14)] text-[#C8FF1F]">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#C9C6D6] mb-3">You Earn 2.5%</h3>
              <p className="text-[#C9C6D6] text-sm leading-relaxed">
                Once the order is delivered, your commission is confirmed and added to your withdrawable balance.
              </p>
            </div>
          </div>
        </div>

        </section>

      {/* ------------------------------------------------------------------ */}
      {/* FAQ                                                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-2xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold">Frequently Asked Questions</h2>
            <p className="mt-3 text-[#C9C6D6]">Everything you need to know before joining.</p>
          </div>
          <FAQAccordion />
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* BOTTOM CTA BANNER                                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[rgba(201,198,214,0.14)] bg-[#1D2244] px-8 py-14 flex flex-col items-center text-center gap-6">
          <CheckCircle className="w-12 h-12 text-[#C8FF1F]" />
          <h2 className="text-2xl font-extrabold">Ready to start earning?</h2>
          <p className="text-[#C9C6D6] max-w-md">
            Join hundreds of affiliates already earning passive income with SmartPrep Station.
            It takes less than 2 minutes to sign up.
          </p>
          {checking ? (
            <div className="h-12 w-52 rounded-xl bg-[#161A35] animate-pulse" />
          ) : (
            <Link
              href={ctaHref}
              className="inline-flex items-center justify-center rounded-xl bg-[#C8FF1F] px-10 py-5 text-lg font-extrabold tracking-wide text-[#161A35] shadow-lg hover:brightness-110 active:scale-95 transition-all"
            >
              {ctaLabel}
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
