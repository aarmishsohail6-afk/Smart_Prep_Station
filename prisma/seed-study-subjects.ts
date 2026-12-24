/**
 * Creates the four per-subject Study Materials products (with variants, cover art and 3D models):
 *   Past Paper (Subject), Model Paper (Subject), SLOs (Subject), Expert Notes (Subject).
 * Safe to re-run: products that already exist are left untouched so admin edits are kept.
 *
 *   PowerShell:  $env:TS_NODE_COMPILER_OPTIONS='{"module":"CommonJS"}'; npx ts-node prisma/seed-study-subjects.ts
 *   add  --reset  to delete and rebuild these four products
 *   add  --rebuild-variants=expert-notes-subject  to rebuild ONLY that product's grade/group/subject variants
 *        (keeps its price, text, images and reviews; existing order and cart lines are moved to the matching new variant)
 *
 * Variant groups (in the order the customer picks them):
 *   Past / Model Paper : Grade -> Group -> Subject -> Islamiyat Medium (only when the subject is Islamiyat)
 *   Expert Notes       : Grade -> Group -> Subject -> Islamiyat Medium (only when the subject is Islamiyat)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const RESET = process.argv.includes("--reset");
const REBUILD = (process.argv.find((a) => a.startsWith("--rebuild-variants=")) ?? "").split("=")[1]?.split(",").filter(Boolean) ?? [];

// ---- PRICES (Rs, per subject book). Placeholders: edit here, or later in the admin panel. ----
const PRICE = { "past-papers-subject": 650, "model-papers-subject": 250, "slos-subject": 200, "expert-notes-subject": 800 };
const MARKUP = 100; // the struck-through regular price is sale price + this, same pattern as the bundles

const MEDIUMS = ["English", "Urdu"];
const MEDIUM_CODE: Record<string, string> = { English: "EN", Urdu: "UR" };
const GROUP_CODE: Record<string, string> = { Computer: "CS", Medical: "MED", Engineering: "ENGR", Commerce: "COMM" };
const SUBJECT_CODE: Record<string, string> = {
  English: "ENG", Urdu: "URD", Maths: "MTH", Physics: "PHY", Chemistry: "CHE", Computer: "COMP", Biology: "BIO",
  Islamiyat: "ISL", "Pak Studies": "PAK", Accounting: "ACC", Commerce: "CMRC", Economics: "ECO",
  "Business Mathematics": "BMT", "Business Statistics": "BST", Banking: "BNK", "Commercial Geography": "CGE",
};

type Row = { grade: string; group?: string; subjects: string[] };

// Past Paper, Model Paper and SLOs share the same grade / group / subject table.
const PAPER_ROWS: Row[] = [
  { grade: "IX", group: "Computer", subjects: ["English", "Urdu", "Maths", "Physics", "Chemistry", "Computer", "Islamiyat"] },
  { grade: "IX", group: "Medical", subjects: ["English", "Urdu", "Maths", "Physics", "Chemistry", "Biology", "Islamiyat"] },
  { grade: "X", group: "Computer", subjects: ["English", "Urdu", "Maths", "Physics", "Chemistry", "Computer", "Pak Studies"] },
  { grade: "X", group: "Medical", subjects: ["English", "Urdu", "Maths", "Physics", "Chemistry", "Biology", "Islamiyat", "Pak Studies"] },
  { grade: "XI", group: "Computer", subjects: ["English", "Urdu", "Maths", "Physics", "Computer"] },
  { grade: "XI", group: "Engineering", subjects: ["English", "Urdu", "Maths", "Physics", "Chemistry"] },
  { grade: "XI", group: "Medical", subjects: ["English", "Urdu", "Physics", "Chemistry", "Biology"] },
  { grade: "XI", group: "Commerce", subjects: ["English", "Urdu", "Accounting", "Commerce", "Economics", "Business Mathematics"] },
  { grade: "XII", group: "Computer", subjects: ["English", "Urdu", "Maths", "Physics", "Computer", "Islamiyat", "Pak Studies"] },
  { grade: "XII", group: "Engineering", subjects: ["English", "Urdu", "Maths", "Physics", "Chemistry", "Islamiyat", "Pak Studies"] },
  { grade: "XII", group: "Medical", subjects: ["English", "Urdu", "Physics", "Chemistry", "Biology", "Islamiyat", "Pak Studies"] },
  { grade: "XII", group: "Commerce", subjects: ["English", "Urdu", "Accounting", "Business Statistics", "Banking", "Commercial Geography", "Islamiyat", "Pak Studies"] },
];

// Expert Notes: IX-X have Computer and Medical only, XI has Computer, Medical and Engineering.
//  Computer never shows Biology (or, in XI, Chemistry); Medical never shows Computer (or, in XI, Maths);
//  Engineering never shows Computer or Biology. Islamiyat is IX only, Pak Studies is X only.
const NOTES_ROWS: Row[] = [
  { grade: "IX", group: "Computer", subjects: ["English", "Physics", "Chemistry", "Computer", "Islamiyat"] },
  { grade: "IX", group: "Medical", subjects: ["English", "Physics", "Chemistry", "Biology", "Islamiyat"] },
  { grade: "X", group: "Computer", subjects: ["English", "Physics", "Chemistry", "Computer", "Pak Studies"] },
  { grade: "X", group: "Medical", subjects: ["English", "Physics", "Chemistry", "Biology", "Pak Studies"] },
  { grade: "XI", group: "Computer", subjects: ["English", "Physics", "Maths", "Computer"] },
  { grade: "XI", group: "Medical", subjects: ["English", "Physics", "Chemistry", "Biology"] },
  { grade: "XI", group: "Engineering", subjects: ["English", "Physics", "Chemistry", "Maths"] },
];

// Names, descriptions and tags follow the matching bundle (prisma/seed-study-bundles.ts).
const PRODUCTS = [
  {
    slug: "past-papers-subject", name: "Past Paper (Subject)", code: "PPS", rows: PAPER_ROWS,
    short: "2020–2026 past papers with paper I answer keys",
    desc: "Past papers from 2020 to 2026, organised by subject and session.\nIncludes paper I answer keys so you can mark your own attempts.\nPractise under timed conditions to learn the exam paper pattern.",
  },
  {
    slug: "model-papers-subject", name: "Model Paper (Subject)", code: "MPS", rows: PAPER_ROWS,
    short: "Upcoming year model papers for guidance",
    desc: "Model papers for the upcoming exam year, written for guidance.\nFollows the usual paper pattern and marking style.\nUse them for a full practice run before the real exam.",
  },
  {
    slug: "slos-subject", name: "SLOs (Subject)", code: "SLS", rows: PAPER_ROWS,
    short: "Official, latest syllabus learning outcomes",
    desc: "The official and latest syllabus student learning outcomes.\nEvery topic listed, so you can check what is left to revise.\nPrinted clean and ready to tick off as you study.",
  },
  {
    slug: "expert-notes-subject", name: "Expert Notes (Subject)", code: "ENS", rows: NOTES_ROWS,
    short: "Key points, concepts and SLO-wise notes",
    desc: "Key points and core concepts, explained clearly and kept short.\nRelated practice questions to test yourself after each topic.\nSLO-wise notes, so you always know what each lesson covers.",
  },
] as const;

const uniq = <T,>(xs: T[]) => Array.from(new Set(xs));

type Prod = (typeof PRODUCTS)[number];
type Db = typeof prisma;

/** Creates Grade -> Group -> Subject -> Islamiyat Medium groups, options and variants for a product.
 *  Returns the variant count and a "grade|subject|medium" -> first matching variant id lookup. */
async function buildVariants(db: Db, productId: string, b: Prod) {
  const hasGroup = b.rows.some((r) => r.group);
  // Groups are created in the order the customer picks them; the product page relies on that order.
  const mkGroup = async (name: string, values: string[]) => {
    const g = await db.variantGroup.create({ data: { productId, name } });
    const ids: Record<string, string> = {};
    for (const value of values) ids[value] = (await db.variantOption.create({ data: { groupId: g.id, value } })).id;
    return ids;
  };
  const grade = await mkGroup("Grade", uniq(b.rows.map((r) => r.grade)));
  const group = hasGroup ? await mkGroup("Group", uniq(b.rows.map((r) => r.group!))) : null;
  const subject = await mkGroup("Subject", uniq(b.rows.flatMap((r) => r.subjects)));
  const medium = await mkGroup("Islamiyat Medium", MEDIUMS);

  let n = 0;
  const lookup = new Map<string, string>();
  for (const row of b.rows) {
    for (const s of row.subjects) {
      // Islamiyat comes in an English and an Urdu medium; every other subject has a single variant.
      const mediums: (string | null)[] = s === "Islamiyat" ? MEDIUMS : [null];
      for (const m of mediums) {
        const ids = [grade[row.grade], ...(group ? [group[row.group!]] : []), subject[s], ...(m ? [medium[m]] : [])];
        const v = await db.productVariant.create({
          data: {
            productId, isActive: true,
            sku: [b.code, row.grade, row.group ? GROUP_CODE[row.group] : null, SUBJECT_CODE[s], m ? MEDIUM_CODE[m] : null].filter(Boolean).join("-"),
            options: { connect: ids.map((id) => ({ id })) },
          },
        });
        const key = [row.grade, s, m ?? ""].join("|");
        if (!lookup.has(key)) lookup.set(key, v.id); // shared subjects (e.g. English) map to the first group listed
        n++;
      }
    }
  }
  return { n, lookup };
}

/** Rebuilds only the variants of an existing product, then moves old order/cart lines onto the new variants. */
async function rebuildVariants(productId: string, b: Prod) {
  await prisma.$transaction(
    async (tx) => {
      const db = tx as unknown as Db;
      const old = await db.productVariant.findMany({
        where: { productId },
        include: { options: { include: { group: true } }, orderItems: { select: { id: true } }, cartItems: { select: { id: true } } },
      });
      const pick = (v: (typeof old)[number], g: string) => v.options.find((o) => o.group.name.toLowerCase() === g)?.value ?? "";
      const moves = old
        .map((v) => ({
          key: [pick(v, "grade"), pick(v, "subject"), pick(v, "islamiyat medium")].join("|"),
          orderIds: v.orderItems.map((x) => x.id),
          cartIds: v.cartItems.map((x) => x.id),
        }))
        .filter((m) => m.orderIds.length || m.cartIds.length);

      await db.productVariant.deleteMany({ where: { productId } });
      await db.variantGroup.deleteMany({ where: { productId } }); // options go with their group
      const { n, lookup } = await buildVariants(db, productId, b);

      let moved = 0, lost = 0;
      for (const m of moves) {
        const target = lookup.get(m.key);
        if (!target) { lost += m.orderIds.length + m.cartIds.length; console.log(`  ! no new variant for "${m.key}" (${m.orderIds.length} order lines, ${m.cartIds.length} cart lines now have no variant)`); continue; }
        if (m.orderIds.length) await db.orderItem.updateMany({ where: { id: { in: m.orderIds } }, data: { variantId: target } });
        if (m.cartIds.length) await db.cartItem.updateMany({ where: { id: { in: m.cartIds } }, data: { variantId: target } });
        moved += m.orderIds.length + m.cartIds.length;
      }
      console.log(`✓ ${b.name}: variants rebuilt (${n} variants); ${moved} order/cart lines moved to matching variants${lost ? `, ${lost} could not be matched` : ""}`);
    },
    { timeout: 120000, maxWait: 20000 }
  );
}

async function main() {
  const category = await prisma.category.upsert({
    where: { slug: "study-materials" },
    update: {},
    create: { name: "Study Materials", slug: "study-materials", description: "Printed AKU-EB study bundles", isActive: true },
  });

  for (const b of PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: b.slug } });
    if (existing && REBUILD.includes(b.slug) && !RESET) { await rebuildVariants(existing.id, b); continue; }
    if (existing && !RESET) { console.log(`• ${b.name}: already exists, skipped`); continue; }
    if (existing) await prisma.product.delete({ where: { id: existing.id } });

    const price = PRICE[b.slug];
    const product = await prisma.product.create({
      data: {
        name: b.name, slug: b.slug, sku: b.code,
        description: b.desc, shortDescription: b.short,
        regularPrice: price + MARKUP, salePrice: price,
        categoryId: category.id, isActive: true, isFeatured: false, isBundleDeal: false,
        tags: ["study materials", "aku-eb", "subject"],
        metaTitle: `${b.name} | Smart Prep Station`, metaDescription: b.short,
      },
    });

    await prisma.productMedia.createMany({
      data: [
        { productId: product.id, url: `/models/${b.slug}.jpg`, type: "IMAGE", alt: `${b.name} cover`, sortOrder: 0, isMain: true },
        { productId: product.id, url: `/models/${b.slug}.glb`, type: "MODEL_3D", alt: `${b.name} 3D book`, sortOrder: 1, isMain: false },
      ],
    });

    const { n } = await buildVariants(prisma, product.id, b);
    console.log(`✓ ${b.name}: ${n} variants`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
