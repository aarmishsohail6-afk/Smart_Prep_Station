/**
 * Landing page layout, editable from Admin > Landing page.
 * Stored as one JSON value in the existing `site_settings` table (key below): no database migration.
 * Everything here has a default equal to what used to be hard-coded, so the page looks the same until an admin saves.
 */
import { SHELF_KINDS, SHELF_SUBJECTS, shelfCover, shelfModel } from "@/components/shop/shelfBooks";

export const LANDING_SETTING_KEY = "landing_layout";

export interface HeroBookCfg { id: string; title: string; slug: string; model: string; cover: string }
export interface HeroCfg {
  eyebrow: string;
  headline: string;
  headlineEm: string;
  asideTitle: string;
  asideText: string;
  /** "auto" = the live bundle products (changes when bundles change); "custom" = the list below */
  mode: "auto" | "custom";
  books: HeroBookCfg[];
}
export interface ShelfBookCfg { id: string; title: string; model: string; cover: string; variantValue: string }
export interface ShelfCfg {
  id: string;
  eyebrow: string;
  lead: string;
  tail: string;
  blurb: string;
  linkLabel: string;
  linkHref: string;
  /** product the books open */
  slug: string;
  /** variant group that variantValue selects (e.g. "Subject") */
  variantGroup: string;
  tipEyebrow: string;
  books: ShelfBookCfg[];
}
export interface ShelvesCfg { eyebrow: string; heading: string; headingEm: string; shelves: ShelfCfg[] }
export interface TestimonialCfg {
  id: string;
  eyebrow: string;
  quote: string;
  author: string;
  title: string;
  titleEm: string;
  subtitle: string;
  model: string;
  cover: string;
  slug: string;
  variantGroup: string;
  variantValue: string;
  ctaLabel: string;
  linkLabel: string;
  linkHref: string;
}
export interface LandingCfg { hero: HeroCfg; shelves: ShelvesCfg; testimonials: TestimonialCfg[] }

export const LIMITS = { heroBooks: 12, shelves: 8, shelfBooks: 12, testimonials: 6 } as const;

export const DEFAULT_LANDING: LandingCfg = {
  hero: {
    eyebrow: "Your Trusted Study Store · Pakistan",
    headline: "Everything you need for",
    headlineEm: "better grades.",
    asideTitle: "Quality You Can Study With",
    asideText:
      "Past papers, comprehensive subject notes, and carefully prepared revision booklets designed to make exam preparation easier, more organised, and effective.",
    mode: "auto",
    books: [],
  },
  shelves: {
    eyebrow: "Shelf by shelf",
    heading: "Walk the",
    headingEm: "shelves",
    shelves: SHELF_KINDS.map((k) => ({
      id: k.id,
      eyebrow: k.eyebrow,
      lead: k.lead,
      tail: k.tail,
      blurb: k.blurb,
      linkLabel: "See all",
      linkHref: "/products",
      slug: k.slug,
      variantGroup: "Subject",
      tipEyebrow: "AKU-EB · Grade IX–XII",
      books: SHELF_SUBJECTS.map((s) => ({
        id: `${k.id}-${s.key}`,
        title: `${s.label} — ${k.name}`,
        model: shelfModel(k.file, s.key),
        cover: shelfCover(k.file, s.key),
        variantValue: s.variant,
      })),
    })),
  },
  testimonials: [
    {
      id: "physics-notes",
      eyebrow: "What a student said",
      quote:
        "I stopped panicking before Physics papers. The notes explained each topic exactly the way the paper asked, and the past papers showed me my mistakes. I went from a B to an A in one term.",
      author: "Hira A., Grade 10, Karachi",
      title: "Physics",
      titleEm: "Notes",
      subtitle: "Grade IX–X · AKU-EB",
      model: shelfModel("expert-notes", "physics"),
      cover: shelfCover("expert-notes", "physics"),
      slug: "expert-notes-subject",
      variantGroup: "Subject",
      variantValue: "Physics",
      ctaLabel: "View Details",
      linkLabel: "Order a copy",
      linkHref: "/products",
    },
  ],
};

const str = (v: unknown, fallback: string, max = 600) => (typeof v === "string" ? v.slice(0, max) : fallback);
/** only site-relative paths and https URLs are accepted for models, covers and links */
const url = (v: unknown, fallback = "") =>
  typeof v === "string" && (/^\/(?!\/)/.test(v) || /^https:\/\//i.test(v)) ? v.slice(0, 1000) : v === "" ? "" : fallback;
const slug = (v: unknown, fallback = "") => (typeof v === "string" ? v.trim().replace(/[^a-z0-9-_]/gi, "").slice(0, 120) : fallback);
const arr = <T,>(v: unknown, max: number, f: (x: any, i: number) => T): T[] =>
  Array.isArray(v) ? v.slice(0, max).filter((x) => x && typeof x === "object").map(f) : [];
const id = (v: unknown, i: number, p: string) => (typeof v === "string" && v ? v.slice(0, 60) : `${p}-${i}-${Math.random().toString(36).slice(2, 7)}`);

/** Cleans whatever was saved (or posted) into a complete, safe config. Missing parts fall back to the defaults. */
export function sanitizeLanding(raw: unknown): LandingCfg {
  const d = DEFAULT_LANDING;
  const r: any = raw && typeof raw === "object" ? raw : {};
  const h: any = r.hero ?? {};
  const s: any = r.shelves ?? {};
  return {
    hero: {
      eyebrow: str(h.eyebrow, d.hero.eyebrow, 200),
      headline: str(h.headline, d.hero.headline, 200),
      headlineEm: str(h.headlineEm, d.hero.headlineEm, 200),
      asideTitle: str(h.asideTitle, d.hero.asideTitle, 200),
      asideText: str(h.asideText, d.hero.asideText, 800),
      mode: h.mode === "custom" ? "custom" : "auto",
      books: arr(h.books, LIMITS.heroBooks, (b, i) => ({
        id: id(b.id, i, "hero"),
        title: str(b.title, "", 120),
        slug: slug(b.slug),
        model: url(b.model),
        cover: url(b.cover),
      })),
    },
    shelves: {
      eyebrow: str(s.eyebrow, d.shelves.eyebrow, 200),
      heading: str(s.heading, d.shelves.heading, 200),
      headingEm: str(s.headingEm, d.shelves.headingEm, 200),
      shelves: Array.isArray(s.shelves)
        ? arr(s.shelves, LIMITS.shelves, (k, i) => ({
            id: id(k.id, i, "shelf"),
            eyebrow: str(k.eyebrow, "", 120),
            lead: str(k.lead, "", 120),
            tail: str(k.tail, "", 120),
            blurb: str(k.blurb, "", 400),
            linkLabel: str(k.linkLabel, "See all", 60),
            linkHref: url(k.linkHref, "/products") || "/products",
            slug: slug(k.slug),
            variantGroup: str(k.variantGroup, "Subject", 60),
            tipEyebrow: str(k.tipEyebrow, "", 120),
            books: arr(k.books, LIMITS.shelfBooks, (b, j) => ({
              id: id(b.id, j, "book"),
              title: str(b.title, "", 120),
              model: url(b.model),
              cover: url(b.cover),
              variantValue: str(b.variantValue, "", 120),
            })),
          }))
        : d.shelves.shelves,
    },
    testimonials: Array.isArray(r.testimonials)
      ? arr(r.testimonials, LIMITS.testimonials, (t, i) => ({
          id: id(t.id, i, "quote"),
          eyebrow: str(t.eyebrow, "", 120),
          quote: str(t.quote, "", 800),
          author: str(t.author, "", 160),
          title: str(t.title, "", 120),
          titleEm: str(t.titleEm, "", 120),
          subtitle: str(t.subtitle, "", 160),
          model: url(t.model),
          cover: url(t.cover),
          slug: slug(t.slug),
          variantGroup: str(t.variantGroup, "Subject", 60),
          variantValue: str(t.variantValue, "", 120),
          ctaLabel: str(t.ctaLabel, "View Details", 60),
          linkLabel: str(t.linkLabel, "Order a copy", 60),
          linkHref: url(t.linkHref, "/products") || "/products",
        }))
      : d.testimonials,
  };
}
