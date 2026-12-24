import {
  COVER_PRODUCTS,
  GRADE_GROUP,
  MAX_COPIES_PER_ITEM,
  MAX_COVERS_PER_PDF,
  REPEAT_BY_QUANTITY,
  SHOW_MEDIUM_ON_COVER,
  SUBJECT_GROUP,
  type CoverTemplate,
} from "./config";

/** Thrown for anything the admin can fix or needs to know about; the message is shown as-is. */
export class CoverError extends Error {}

export interface VariantOptionRow { value: string; group: { name: string } }
export interface VariantRow { id: string; sku?: string | null; options: VariantOptionRow[] }
export interface OrderItemRow {
  productName: string;
  quantity: number;
  variantId: string | null;
  product: { slug: string; name: string } | null;
  variant: VariantRow | null;
}
export interface SubjectProductRow { name: string; variants: VariantRow[] }
/** Returns the subject product with its ACTIVE variants (options + group names included), or null. */
export type LoadSubjectProduct = (slug: string) => Promise<SubjectProductRow | null>;

export interface CoverSpec {
  template: CoverTemplate;
  /** Text printed in the black shape. */
  label: string;
}
export interface ResolveResult { covers: CoverSpec[]; skipped: string[] }

const norm = (s: string) => s.trim().toLowerCase();
const optionOf = (v: VariantRow, group: string) => v.options.find((o) => norm(o.group.name) === group);
const describe = (v: VariantRow) => v.options.map((o) => o.value).join(" / ");

function labelFor(subject: string, v: VariantRow): string {
  if (!SHOW_MEDIUM_ON_COVER) return subject;
  const medium = v.options.find((o) => norm(o.group.name).endsWith("medium"));
  return medium ? `${subject} (${medium.value})` : subject;
}

export async function resolveCovers(items: OrderItemRow[], load: LoadSubjectProduct): Promise<ResolveResult> {
  const covers: CoverSpec[] = [];
  const skipped: string[] = [];
  const cache = new Map<string, SubjectProductRow | null>();
  const loadCached = async (slug: string) => {
    if (!cache.has(slug)) cache.set(slug, await load(slug));
    return cache.get(slug)!;
  };

  for (const item of items) {
    const cfg = item.product ? COVER_PRODUCTS[item.product.slug] : undefined;
    if (!cfg) { skipped.push(item.productName); continue; }

    const v = item.variant;
    if (!v) {
      throw new CoverError(
        `"${item.productName}" has no variant on this order (it may have been deleted since the order was placed), so the subjects can't be worked out.`
      );
    }

    const perItem: CoverSpec[] = [];

    if (cfg.kind === "subject") {
      const subject = optionOf(v, SUBJECT_GROUP);
      if (!subject) {
        throw new CoverError(`"${item.productName}" (${describe(v)}) has no "Subject" variant option, so there is no subject to print.`);
      }
      perItem.push({ template: cfg.template, label: labelFor(subject.value, v) });
    } else {
      const grade = optionOf(v, GRADE_GROUP);
      if (!grade) {
        throw new CoverError(`"${item.productName}" (${describe(v)}) has no "Grade" variant option, so its subjects can't be looked up.`);
      }
      const subjectProduct = await loadCached(cfg.subjectProductSlug);
      if (!subjectProduct) {
        throw new CoverError(`The subject product "${cfg.subjectProductSlug}" needed for "${item.productName}" was not found. Has it been deleted or renamed?`);
      }

      // Apply the bundle's chosen variants (Grade, Group, Islamiyat Medium, ...) to the subject product.
      // A subject variant that has no option in a given group (e.g. a non-Islamiyat subject has no
      // medium) is not excluded by that group.
      const criteria = v.options.filter((o) => norm(o.group.name) !== SUBJECT_GROUP);
      const matching = subjectProduct.variants.filter((sv) =>
        criteria.every((c) => {
          const theirs = sv.options.find((o) => norm(o.group.name) === norm(c.group.name));
          return !theirs || norm(theirs.value) === norm(c.value);
        })
      );

      const selected = criteria.map((c) => `${c.group.name}: ${c.value}`).join(", ");
      if (matching.length === 0) {
        throw new CoverError(
          `No "${subjectProduct.name}" subjects are available for ${selected}, so no covers could be made for "${item.productName}".`
        );
      }

      // One cover per subject. If several variants of the same subject match (e.g. Islamiyat in
      // English and Urdu because the bundle variant has no medium), the selection doesn't
      // distinguish them, so the subject is printed once without a medium.
      const bySubject = new Map<string, VariantRow[]>();
      for (const sv of matching) {
        const s = optionOf(sv, SUBJECT_GROUP);
        if (!s) {
          throw new CoverError(`A "${subjectProduct.name}" variant (${describe(sv)}) has no "Subject" option, so it can't be put on a cover.`);
        }
        const key = norm(s.value);
        bySubject.set(key, [...(bySubject.get(key) ?? []), sv]);
      }
      for (const list of Array.from(bySubject.values())) {
        const subjectName = optionOf(list[0], SUBJECT_GROUP)!.value;
        perItem.push({ template: cfg.template, label: list.length > 1 ? subjectName : labelFor(subjectName, list[0]) });
      }
    }

    const copies = REPEAT_BY_QUANTITY ? Math.min(Math.max(1, item.quantity || 1), MAX_COPIES_PER_ITEM) : 1;
    for (let i = 0; i < copies; i++) covers.push(...perItem);
  }

  if (covers.length === 0) {
    throw new CoverError(
      skipped.length
        ? `This order has no study-material items that use covers (only: ${skipped.join(", ")}).`
        : "This order has no items."
    );
  }
  if (covers.length > MAX_COVERS_PER_PDF) {
    throw new CoverError(`This order would need ${covers.length} covers, more than the ${MAX_COVERS_PER_PDF} allowed in one PDF.`);
  }
  return { covers, skipped };
}
