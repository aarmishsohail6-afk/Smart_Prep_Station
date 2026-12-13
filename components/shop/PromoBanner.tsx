import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PromoBanner() {
  return (
    <section className="py-6 md:py-8 bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="bg-[#C9C6D6] border-l-4 border-l-[#C8FF1F] rounded-xl p-6 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl md:text-3xl font-bold text-[#161A35] tracking-[-0.01em] mb-2">
              Free Delivery on Orders Above PKR 5,000
            </h2>
            <p className="text-[#252B54] text-sm md:text-base leading-relaxed">
              Order AKU-EB past papers, SLO study notes, or desk accessories and receive free shipping across Pakistan.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-[#161A35] hover:bg-[#101329] text-[#C8FF1F] font-semibold py-3 px-6 rounded-lg transition-colors shrink-0 active:scale-[0.97]"
          >
            Shop Now <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
}