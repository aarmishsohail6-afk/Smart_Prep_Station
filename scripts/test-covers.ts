/**
 * Checks the cover logic against fixtures that mirror prisma/seed-study-*.ts (no database needed),
 * and writes sample PDFs so you can look at them.
 *   npx tsx scripts/test-covers.ts [outDir]
 */
import assert from "node:assert/strict";
import { promises as fs, readFileSync } from "fs";
import path from "path";
import { resolveCovers, CoverError, type VariantRow, type OrderItemRow, type LoadSubjectProduct } from "../lib/covers/resolve";
import { renderCovers } from "../lib/covers/render";

// ---- fixtures: the real rows from prisma/seed-study-subjects.ts ----
type Row = { grade: string; group?: string; subjects: string[] };
const seedSrc = readFileSync(path.join(process.cwd(), "prisma", "seed-study-subjects.ts"), "utf8");
const rowsOf = (name: string): Row[] => new Function(`return ${seedSrc.match(new RegExp(`const ${name}: Row\\[\\] = (\\[[\\s\\S]*?\\n\\]);`))![1]}`)();
const PAPER_ROWS = rowsOf("PAPER_ROWS");
const NOTES_ROWS = rowsOf("NOTES_ROWS");
let id = 0;
const opt = (group: string, value: string) => ({ value, group: { name: group } });
function subjectVariants(rows: Row[]): VariantRow[] {
  const out: VariantRow[] = [];
  for (const r of rows) for (const s of r.subjects) for (const m of s === "Islamiyat" ? ["English", "Urdu"] : [null]) {
    out.push({ id: `v${++id}`, options: [opt("Grade", r.grade), ...(r.group ? [opt("Group", r.group)] : []), opt("Subject", s), ...(m ? [opt("Islamiyat Medium", m)] : [])] });
  }
  return out;
}
const PRODUCTS: Record<string, { name: string; variants: VariantRow[] }> = {
  "past-papers-subject": { name: "Past Paper (Subject)", variants: subjectVariants(PAPER_ROWS) },
  "expert-notes-subject": { name: "Expert Notes (Subject)", variants: subjectVariants(NOTES_ROWS) },
  "slos-subject": { name: "SLOs (Subject)", variants: subjectVariants(PAPER_ROWS) },
};
const load: LoadSubjectProduct = async (slug) => PRODUCTS[slug] ?? null;

const bundleItem = (slug: string, grade: string, group: string, medium?: string, qty = 1): OrderItemRow => ({
  productName: slug, quantity: qty, variantId: "x", product: { slug, name: slug },
  variant: { id: "x", options: [opt("Grade", grade), opt("Group", group), ...(medium ? [opt("Islamiyat Medium", medium)] : [])] },
});
const subjectItem = (slug: string, grade: string, group: string | null, subject: string, medium?: string, qty = 1): OrderItemRow => ({
  productName: slug, quantity: qty, variantId: "x", product: { slug, name: slug },
  variant: { id: "x", options: [opt("Grade", grade), ...(group ? [opt("Group", group)] : []), opt("Subject", subject), ...(medium ? [opt("Islamiyat Medium", medium)] : [])] },
});
const labels = async (items: OrderItemRow[]) => (await resolveCovers(items, load)).covers.map((c) => c.label);
const rejects = async (items: OrderItemRow[], re: RegExp) =>
  assert.rejects(() => resolveCovers(items, load), (e: any) => e instanceof CoverError && re.test(e.message));

async function main() {
  const outDir = process.argv[2] || "/tmp/covers-out";
  await fs.mkdir(outDir, { recursive: true });

  // The example from the brief: Grade XI + Computer past-paper bundle
  assert.deepEqual(await labels([bundleItem("past-papers-bundle", "XI", "Computer")]), ["English", "Urdu", "Maths", "Physics", "Computer"]);
  // Different group of the same grade gives different subjects
  assert.deepEqual(await labels([bundleItem("past-papers-bundle", "XI", "Commerce")]), ["English", "Urdu", "Accounting", "Commerce", "Economics", "Business Mathematics"]);
  // Islamiyat medium chosen: only that medium is used, and it's printed on the cover
  assert.deepEqual(await labels([bundleItem("past-papers-bundle", "XII", "Computer", "Urdu")]),
    ["English", "Urdu", "Maths", "Physics", "Computer", "Islamiyat (Urdu)", "Pak Studies"]);
  // Expert Notes (Subject) now has a Group: each group only shows its own subjects
  const notes = (grade: string, group: string) => labels([bundleItem("expert-notes-bundle", grade, group)]);
  assert.deepEqual(await notes("XI", "Computer"), ["English", "Physics", "Maths", "Computer"]);
  assert.deepEqual(await notes("XI", "Medical"), ["English", "Physics", "Chemistry", "Biology"]);
  assert.deepEqual(await notes("XI", "Engineering"), ["English", "Physics", "Chemistry", "Maths"]);
  assert.deepEqual(await notes("IX", "Computer"), ["English", "Physics", "Chemistry", "Computer", "Islamiyat"]);
  assert.deepEqual(await notes("X", "Medical"), ["English", "Physics", "Chemistry", "Biology", "Pak Studies"]);
  // the rules as asked
  const has = (g: string, gr: string, s: string) => NOTES_ROWS.find((r) => r.grade === g && r.group === gr)!.subjects.includes(s);
  assert.deepEqual(NOTES_ROWS.map((r) => r.grade + r.group).sort(), ["IXComputer", "IXMedical", "XComputer", "XMedical", "XIComputer", "XIEngineering", "XIMedical"].sort());
  for (const g of ["IX", "X", "XI"]) assert.ok(!has(g, "Computer", "Biology"));
  for (const g of ["IX", "X", "XI"]) assert.ok(!has(g, "Medical", "Computer"));
  assert.ok(!has("XI", "Computer", "Chemistry") && !has("XI", "Medical", "Maths") && !has("XI", "Engineering", "Computer") && !has("XI", "Engineering", "Biology"));
  for (const gr of ["Computer", "Medical"]) assert.ok(has("IX", gr, "Islamiyat") && !has("X", gr, "Islamiyat") && has("X", gr, "Pak Studies") && !has("IX", gr, "Pak Studies"));
  for (const gr of ["Computer", "Medical", "Engineering"]) assert.ok(!has("XI", gr, "Islamiyat") && !has("XI", gr, "Pak Studies"));
  // an XI Commerce notes bundle has no matching subjects -> clear error
  await rejects([bundleItem("expert-notes-bundle", "XI", "Commerce")], /No .* subjects are available/);
  // No medium chosen (Grade X bundle): Islamiyat matches English+Urdu, so it is printed once, without a medium
  assert.deepEqual(await labels([bundleItem("past-papers-bundle", "X", "Medical")]),
    ["English", "Urdu", "Maths", "Physics", "Chemistry", "Biology", "Islamiyat", "Pak Studies"]);
  // Per-subject product: one cover, with its subject
  assert.deepEqual(await labels([subjectItem("past-papers-subject", "XI", "Computer", "Physics")]), ["Physics"]);
  assert.deepEqual(await labels([subjectItem("slos-subject", "IX", "Computer", "Islamiyat", "English")]), ["Islamiyat (English)"]);
  // Several products in one order, and non-cover products are skipped
  const mixed: OrderItemRow[] = [
    subjectItem("past-papers-subject", "XI", "Computer", "Physics"),
    bundleItem("slos-bundle", "XI", "Computer"),
    { productName: "Pen", quantity: 1, variantId: null, product: { slug: "pen", name: "Pen" }, variant: null },
  ];
  const r = await resolveCovers(mixed, load);
  assert.equal(r.covers.length, 6); assert.deepEqual(r.skipped, ["Pen"]);
  assert.equal(r.covers[0].template, "past-papers-subject"); assert.equal(r.covers[1].template, "slos-subject");
  // Quantity 2 prints each cover twice
  assert.equal((await labels([bundleItem("past-papers-bundle", "XI", "Computer", undefined, 2)])).length, 10);

  // ---- errors the admin should see ----
  await rejects([bundleItem("past-papers-bundle", "IX", "Commerce")], /No .* subjects are available/); // combo not in the subject product
  await rejects([{ ...bundleItem("past-papers-bundle", "XI", "Computer"), variant: null }], /no variant/);
  await rejects([{ productName: "Pen", quantity: 1, variantId: null, product: { slug: "pen", name: "Pen" }, variant: null }], /no study-material items/);
  await rejects([bundleItem("model-papers-bundle", "XI", "Computer")], /was not found/); // subject product missing
  await rejects([{ ...subjectItem("past-papers-subject", "XI", "Computer", "Physics"), variant: { id: "x", options: [opt("Grade", "XI")] } }], /no "Subject"/);
  console.log("logic checks passed");

  // ---- render samples ----
  const sample = await resolveCovers([
    bundleItem("past-papers-bundle", "XII", "Commerce", "Urdu"),
    bundleItem("slos-bundle", "XI", "Commerce"),
    subjectItem("expert-notes-subject", "IX", "Computer", "Islamiyat", "Urdu"),
  ], load);
  const pdf = await renderCovers(sample.covers);
  await fs.writeFile(path.join(outDir, "sample-covers.pdf"), pdf);
  console.log(`wrote ${sample.covers.length} covers (${Math.round(pdf.length / 1024)} KB) to ${outDir}/sample-covers.pdf`);
}
main().catch((e) => { console.error(e); process.exit(1); });
