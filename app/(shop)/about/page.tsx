import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Heart, Target, Users, BookOpen } from "lucide-react";
import AboutFx from "./AboutFx";
import "./about.css";

export const metadata: Metadata = {
  title: "About Us | Smart Prep Station",
  description:
    "Learn about Smart Prep Station — our mission to empower students with AKU-EB study materials, past papers, and SLO notes.",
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
    <div className="ab">
      <AboutFx />

      {/* Intro */}
      <section className="ab-hero">
        <div className="ab-wrap">
          <h1 className="ab-rv">
            Ace your <i>exams</i>
          </h1>
          <p className="ab-rv" style={{ ["--d" as string]: 2 }}>
            Smart Prep Station was built around a straightforward goal: giving Grade 9-12 students direct access to structured AKU-EB (Aga Khan University Examination Board) study materials — including past papers, comprehensive notes, and detailed SLO guides.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="ab-cards">
        <div className="ab-wrap">
          <article className="ab-index ab-rv">
            <span className="ab-mono">01</span>
            <h2>
              Our <i>Mission</i>
            </h2>
            <p>
              To make reliable, syllabus-accurate AKU-EB preparation materials accessible across Pakistan. With past papers, concise revision notes, and SLO guides, every student can study with clarity.
            </p>
          </article>
          <article className="ab-index ab-rv" style={{ ["--d" as string]: 2 }}>
            <span className="ab-mono">02</span>
            <h2>
              Our <i>Vision</i>
            </h2>
            <p>
              To be Pakistan&apos;s most dependable academic resource store — known for practical study packs and tools that tangibly help students prepare, practice, and score higher.
            </p>
          </article>
        </div>
      </section>

      {/* Values */}
      <section className="ab-values">
        <div className="ab-wrap">
          <div className="ab-head">
            <h2 className="ab-rv">
              What We <i>Stand For</i>
            </h2>
            <Link href="/products" className="ab-btn ab-rv" style={{ ["--d" as string]: 1 }}>
              Browse Study Materials <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>

          <div className="ab-vgrid">
            {VALUES.map(({ icon: Icon, title, description }, i) => (
              <div key={title} className="ab-val ab-rv" style={{ ["--d" as string]: i }}>
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
