/**
 * Order cover pages: which products get covers, and which template each one uses.
 * Templates live in assets/covers/<template>.pdf (the cover art with the SUBJECT text removed).
 *
 * To support a new product, add its slug below and drop a matching blank template in assets/covers/.
 */

export type CoverTemplate =
  | "past-papers-subject"
  | "model-papers-subject"
  | "slos-subject"
  | "expert-notes-subject";

export interface CoverProductConfig {
  /** "subject": the ordered variant itself names the subject.
   *  "bundle":  the subjects are looked up on `subjectProductSlug` using the bundle's chosen variants. */
  kind: "subject" | "bundle";
  template: CoverTemplate;
  /** Subject product the bundle expands into (for kind "subject" this is the product itself). */
  subjectProductSlug: string;
}

export const COVER_PRODUCTS: Record<string, CoverProductConfig> = {
  // Per-subject products: one cover for the chosen subject
  "past-papers-subject": { kind: "subject", template: "past-papers-subject", subjectProductSlug: "past-papers-subject" },
  "model-papers-subject": { kind: "subject", template: "model-papers-subject", subjectProductSlug: "model-papers-subject" },
  "slos-subject": { kind: "subject", template: "slos-subject", subjectProductSlug: "slos-subject" },
  "expert-notes-subject": { kind: "subject", template: "expert-notes-subject", subjectProductSlug: "expert-notes-subject" },
  // Bundles: one cover per subject available for the chosen grade / group / medium
  "past-papers-bundle": { kind: "bundle", template: "past-papers-subject", subjectProductSlug: "past-papers-subject" },
  "model-papers-bundle": { kind: "bundle", template: "model-papers-subject", subjectProductSlug: "model-papers-subject" },
  "slos-bundle": { kind: "bundle", template: "slos-subject", subjectProductSlug: "slos-subject" },
  "expert-notes-bundle": { kind: "bundle", template: "expert-notes-subject", subjectProductSlug: "expert-notes-subject" },
};

/** Variant group names (matched case-insensitively) shared by bundles and subject products. */
export const SUBJECT_GROUP = "subject";
export const GRADE_GROUP = "grade";

/** Print "(Urdu)" / "(English)" after the subject when the variant has an Islamiyat medium. */
export const SHOW_MEDIUM_ON_COVER = false;

/** A quantity of 2 prints 2 covers per subject (one per physical book). Set false for one cover each. */
export const REPEAT_BY_QUANTITY = true;
export const MAX_COPIES_PER_ITEM = 20;
export const MAX_COVERS_PER_PDF = 300;

/** Text style inside the black shape (the original design: Newsreader 36pt, 61.5 size). */
export const COVER_TEXT = {
  fontFile: "Newsreader36pt-Regular.ttf",
  size: 61.5,
  minSize: 36,          // below this the name is wrapped onto two lines instead of shrinking further
  twoLineMaxSize: 40,   // two lines must also fit the shape's height (about 110pt)
  maxWidth: 400,        // pt, inside the black shape (page is 595pt wide)
  centerX: 297.64,
  centerY: 338.7,       // vertical centre of the black shape (PDF coordinates, origin bottom-left)
  color: [0.972549, 0.972549, 0.972549] as [number, number, number],
  uppercase: true,
};
