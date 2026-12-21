import type { BookOrigin } from "@/components/shop/bookScene";

/** What the landing page hands to the catalogue's ProductBook (same book, same opening and closing animation). */
export interface ProductOpenSpec {
  slug: string;
  title: string;
  /** flat cover art (also what flies to the bag) */
  cover?: string;
  /** the book's own 3D model */
  model?: string;
  /** the on-screen 3D book this one opens out of */
  origin?: BookOrigin | null;
  /** variant choices made in advance: group name -> option value, e.g. { Subject: "Physics" } */
  preselect?: Record<string, string>;
}

/**
 * The five subjects that have a 3D model per shelf. `variant` is the exact option value of the product's
 * "Subject" variant group (see prisma/seed-study-subjects.ts); `key` is the file-name part.
 */
export const SHELF_SUBJECTS = [
  { key: "physics", label: "Physics", variant: "Physics" },
  { key: "chemistry", label: "Chemistry", variant: "Chemistry" },
  { key: "biology", label: "Biology", variant: "Biology" },
  { key: "computer", label: "Computer Science", variant: "Computer" },
  { key: "pak-studies", label: "Pak Studies", variant: "Pak Studies" },
] as const;

/** One shelf per study-material type. `slug` is the per-subject product it opens, `file` the model file prefix. */
export const SHELF_KINDS = [
  { id: "papers", slug: "past-papers-subject", file: "past-papers", name: "Past Papers", eyebrow: "Shelf one", lead: "Past", tail: "Papers", blurb: "Every past question, sorted by year and subject." },
  { id: "notes", slug: "expert-notes-subject", file: "expert-notes", name: "Notes", eyebrow: "Shelf two", lead: "", tail: "Notes", blurb: "Clean chapter-wise notes, written for how the board asks." },
  { id: "slos", slug: "slos-subject", file: "slos", name: "SLOs", eyebrow: "Shelf three", lead: "", tail: "SLOs", blurb: "Every student learning outcome, explained and checked off." },
] as const;

export const shelfModel = (file: string, key: string) => `/models/shelf/${file}-${key}.glb`;
export const shelfCover = (file: string, key: string) => `/models/shelf/${file}-${key}.jpg`;

/** Downloads and decodes an image so it paints instantly when the book opens. Never rejects. */
export function warmImage(url?: string, timeoutMs = 5000): Promise<void> {
  if (!url) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    const t = window.setTimeout(resolve, timeoutMs);
    const done = () => { window.clearTimeout(t); resolve(); };
    img.onload = () => (img.decode ? img.decode().catch(() => {}).then(done) : done());
    img.onerror = done;
    img.src = url;
  });
}
