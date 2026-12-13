import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Heart, Target, Users, BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | SmartPrep Station",
  description:
    "Learn about SmartPrep Station — our mission to empower students with AKU-EB study materials, past papers, and SLO notes.",
};

const VALUES = [
  {
    icon: Heart,
    title: "Student First",
    description: "Every resource is organized around what students actually need to prepare for exams.",
  },
  {
    icon: Target,
    title: "Syllabus Accurate",
    description: "Materials stay aligned with current AKU-EB marking schemes and SLO requirements.",
  },
  {
    icon: Users,
    title: "Educator Reviewed",
    description: "Curated with teachers and subject specialists rather than generic summaries.",
  },
  {
    icon: BookOpen,
    title: "Built for Revision",
    description: "Formatted cleanly for fast revision before quizzes, mocks, and board finals.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#161A35]">
      {/* Intro */}
      <section className="py-12 md:py-16 border-b border-[rgba(201,198,214,0.14)]">
        <div className="max-w-4xl mx-auto px-4">
          <h1
            className="text-3xl md:text-5xl font-bold text-[#C9C6D6] mb-5 tracking-[-0.02em]"
            style={{ textWrap: "balance" }}
          >
            Empowering Students to Ace Their Exams
          </h1>
          <p className="text-[#C9C6D6] text-base md:text-lg leading-relaxed" style={{ textWrap: "pretty" }}>
            SmartPrep Station was built around a straightforward goal: giving Grade 9-12 students direct access to structured AKU-EB (Aga Khan University Examination Board) study materials — including past papers, comprehensive notes, and detailed SLO guides.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-12 md:py-16 border-b border-[rgba(201,198,214,0.14)] bg-[#101329]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-[#C9C6D6] mb-3">Our Mission</h2>
              <p className="text-[#C9C6D6] leading-relaxed text-sm md:text-base">
                To make reliable, syllabus-accurate AKU-EB preparation materials accessible across Pakistan. With past papers, concise revision notes, and SLO guides, every student can study with clarity.
              </p>
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-[#C9C6D6] mb-3">Our Vision</h2>
              <p className="text-[#C9C6D6] leading-relaxed text-sm md:text-base">
                To be Pakistan&apos;s most dependable academic resource store — known for practical study packs and tools that tangibly help students prepare, practice, and score higher.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] tracking-[-0.01em]">
              What We Stand For
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-semibold py-2.5 px-5 rounded-lg text-sm transition-colors w-fit"
            >
              Browse Study Materials <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-5 flex flex-col gap-3"
              >
                <Icon className="w-5 h-5 text-[#C8FF1F]" strokeWidth={1.5} />
                <div>
                  <h3 className="text-[#C9C6D6] font-semibold text-base mb-1">{title}</h3>
                  <p className="text-[#C9C6D6] text-sm leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}