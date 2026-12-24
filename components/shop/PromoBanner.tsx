import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FreeShippingText from "@/components/shared/FreeShippingText";

export default function PromoBanner() {
  return (
    <section className="py-6 md:py-8 bg-[#f3ede3]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="bg-[#2a2521] border-l-4 border-l-[#9c4a2f] rounded-xl p-6 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl md:text-3xl font-bold text-[#fbf8f1] tracking-[-0.01em] mb-2">
              <FreeShippingText template="Free Delivery on Orders Above {amount}" fallback="Study Materials Delivered Across Pakistan" />
            </h2>
            <p className="text-[#fbf8f1] text-sm md:text-base leading-relaxed">
              Order AKU-EB past papers, SLO study notes, or desk accessories and receive free shipping across Pakistan.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-[#f3ede3] hover:bg-[#ebe3d6] text-[#9c4a2f] font-semibold py-3 px-6 rounded-lg transition-colors shrink-0 active:scale-[0.97]"
          >
            Shop Now <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
}