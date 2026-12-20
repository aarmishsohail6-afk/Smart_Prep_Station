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

const TICKER = ["Past papers", "Study notes", "SLO guides", "AKU-EB", "Grade IX–XII", "Delivered across Pakistan"];

const STATS = [
  { big: "IX–XII", label: "Grades covered, every pack built for them" },
  { big: "3", label: "kinds of material: past papers, notes and SLO guides" },
  { big: "1–3", label: "business days for us to process an order" },
  { big: "PK", label: "delivered by courier anywhere in Pakistan" },
];

const STEPS = [
  {
    title: "Curate",
    text: "Every resource is organised around what students actually need to prepare, and kept aligned with current AKU-EB marking schemes and SLO requirements.",
  },
  {
    title: "Review",
    text: "Packs are shaped together with teachers and subject specialists, not copied from generic summaries.",
  },
  {
    title: "Inspect",
    text: "Each printed resource is checked and verified before it ships, so what arrives is what you were promised.",
  },
  {
    title: "Deliver",
    text: "Orders are processed within 1–3 business days, then travel by courier in about 7–10 business days.",
  },
];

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

      {/* Hero */}
      <section className="ab-hero">
        <div className="ab-wrap">
          <div>
            <p className="ab-eyebrow ab-rv">About Smart Prep Station</p>
            <h1 className="ab-display ab-rv" style={{ ["--d" as string]: 1 }}>
              <span className="ln">Ace your</span>
              <span className="ln ind">
                <i>exams</i>, one
              </span>
              <span className="ln">page at a time.</span>
            </h1>
            <p className="ab-lede ab-rv" style={{ ["--d" as string]: 2 }}>
              Structured AKU-EB study materials for Grade 9–12 students: past papers, comprehensive notes and detailed SLO guides, in one dependable place.
            </p>
            <div className="ab-cta ab-rv" style={{ ["--d" as string]: 3 }}>
              <Link href="/products" className="ab-btn solid">
                Browse study materials <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
              <Link href="/faq" className="ab-btn ghost">
                Read the FAQ
              </Link>
            </div>
          </div>

          <div className="ab-shelf" aria-hidden="true">
            <div className="ab-glow" />
            <div className="ab-book b1">
              <small>AKU-EB</small>
              <b>
                Past <i>papers</i>
              </b>
            </div>
            <div className="ab-book b3">
              <small>Grade IX–XII</small>
              <b>
                SLO <i>guides</i>
              </b>
            </div>
            <div className="ab-book b2">
              <small>Revision</small>
              <b>
                Study <i>notes</i>
              </b>
            </div>
            <p className="ab-note">Hover the stack. Every title is a real kind of pack.</p>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="ab-ticker" aria-hidden="true">
        <div className="ab-track">
          {[0, 1].map((k) => (
            <div key={k} style={{ display: "flex" }}>
              {TICKER.map((t, i) => (
                <span key={`${k}-${i}`}>
                  {i % 2 ? <i>{t}</i> : t}
                  <em>●</em>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Story */}
      <section className="ab-story">
        <div className="ab-wrap">
          <aside className="ab-side ab-rv">
            <span className="ab-mono">N° 01 / Our story</span>
          </aside>

          <div className="ab-body">
            <p className="ab-rv">
              Smart Prep Station was built around a <mark>straightforward goal</mark>: giving Grade 9–12 students direct access to structured AKU-EB study materials.
            </p>
            <p className="ab-rv" style={{ ["--d" as string]: 1 }}>
              Past papers, comprehensive notes and detailed SLO guides, organised around what you actually need before a quiz, a mock or the <mark>board finals</mark>.
            </p>
          </div>

          <div className="ab-marg">
            <p className="ab-rv">
              <b>AKU-EB</b>
              Aga Khan University Examination Board, the syllabus every pack here is built around.
            </p>
            <p className="ab-rv" style={{ ["--d" as string]: 1 }}>
              <b>SLO</b>
              Student Learning Outcomes: the checklist behind each guide, so nothing on the syllabus is missed.
            </p>
          </div>
        </div>
      </section>

      {/* At a glance */}
      <section className="ab-stats">
        <div className="ab-wrap">
          {STATS.map((s, i) => (
            <div key={s.big} className="ab-stat ab-rv" style={{ ["--d" as string]: i }}>
              <b>{s.big}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="ab-cards">
        <div className="ab-wrap">
          <article className="ab-index ab-rv">
            <span className="ab-mono">Card 01</span>
            <h2>
              Our <i>mission</i>
            </h2>
            <p>
              To make reliable, syllabus-accurate AKU-EB preparation materials accessible across Pakistan. With past papers, concise revision notes, and SLO guides, every student can study with clarity.
            </p>
          </article>
          <article className="ab-index ab-rv" style={{ ["--d" as string]: 2 }}>
            <span className="ab-mono">Card 02</span>
            <h2>
              Our <i>vision</i>
            </h2>
            <p>
              To be Pakistan&apos;s most dependable academic resource store — known for practical study packs and tools that tangibly help students prepare, practice, and score higher.
            </p>
          </article>
        </div>
      </section>

      {/* How a pack comes together */}
      <section className="ab-flow">
        <div className="ab-wrap">
          <div className="ab-flow-head">
            <div>
              <p className="ab-eyebrow ab-rv">From desk to doorstep</p>
              <h2 className="ab-h2 ab-rv" style={{ ["--d" as string]: 1 }}>
                How a pack <i>comes together</i>
              </h2>
            </div>
            <p className="ab-lede ab-rv" style={{ ["--d" as string]: 2 }}>
              Four quiet steps between a syllabus and your study desk.
            </p>
          </div>

          <ol className="ab-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="ab-step ab-rv">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      <section className="ab-values">
        <div className="ab-wrap">
          <p className="ab-eyebrow ab-rv">What we stand for</p>
          <h2 className="ab-h2 ab-rv" style={{ ["--d" as string]: 1 }}>
            Four promises we <i>keep on the page</i>
          </h2>
          <div className="ab-vgrid">
            {VALUES.map(({ icon: Icon, title, description }, i) => (
              <div key={title} className="ab-val ab-rv" style={{ ["--d" as string]: i }}>
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                <span className="ab-mono">{String(i + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="ab-end">
        <div className="ab-wrap">
          <p className="ab-eyebrow ab-rv">Your move</p>
          <h2 className="ab-rv" style={{ ["--d" as string]: 1 }}>
            Ready to <i>revise</i>?
          </h2>
          <p className="ab-lede ab-rv" style={{ ["--d" as string]: 2 }}>
            Pick your grade, open a book and start with the pack that fits your exam.
          </p>
          <div className="ab-cta ab-rv" style={{ ["--d" as string]: 3 }}>
            <Link href="/products" className="ab-btn solid">
              Browse study materials <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
            <Link href="/contact" className="ab-btn ghost">
              Talk to us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
