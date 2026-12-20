import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const PILLARS = [
  {
    title: "AKU-EB Past Papers",
    detail: "Organized by grade and subject with clear marking guidance.",
  },
  {
    title: "SLO-Aligned Study Notes",
    detail: "Written around Student Learning Outcomes so nothing extra gets in the way.",
  },
  {
    title: "Print & Study Gear",
    detail: "Clean print formatting and practical desk accessories shipped across Pakistan.",
  },
];

export default function BrandStory() {
  return (
    <section className="py-12 md:py-16 bg-[#f3ede3] border-t border-[rgba(42, 37, 33, 0.13)]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <h2
              className="text-2xl md:text-3xl font-bold text-[#2a2521] mb-4 tracking-[-0.01em]"
              style={{ textWrap: "balance" }}
            >
              Built for Focused Exam Preparation
            </h2>
            <p className="text-[#2a2521] leading-relaxed mb-4" style={{ textWrap: "pretty" }}>
              Smart Prep Station was created so Grade 9-12 students have direct access to targeted AKU-EB study resources — past papers, comprehensive notes, and complete SLO guides without guesswork.
            </p>
            <p className="text-[#2a2521] leading-relaxed mb-6" style={{ textWrap: "pretty" }}>
              Every pack is reviewed by educators and formatted for clarity, helping students revise faster and focus on what is actually tested.
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 border border-[#2a2521]/30 hover:border-[#9c4a2f] text-[#2a2521] hover:text-[#9c4a2f] font-medium py-2.5 px-5 rounded-lg transition-colors text-sm"
            >
              About Smart Prep Station <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="lg:col-span-6 bg-[#2a2521] text-[#fbf8f1] rounded-xl divide-y divide-[rgba(42, 37, 33, 0.12)]">
            {PILLARS.map((item) => (
              <div key={item.title} className="p-5 flex items-start gap-3.5">
                <Check className="w-4 h-4 text-[#fbf8f1] shrink-0 mt-1" strokeWidth={2.25} />
                <div>
                  <h3 className="text-[#fbf8f1] font-semibold text-base">{item.title}</h3>
                  <p className="text-[#fbf8f1] text-sm mt-1 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}