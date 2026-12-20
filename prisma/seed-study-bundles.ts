/**
 * Creates the four Study Materials bundles (with variants, cover art and 3D models).
 * Safe to re-run: products that already exist are left untouched so admin edits are kept.
 *
 *   PowerShell:  $env:TS_NODE_COMPILER_OPTIONS='{"module":"CommonJS"}'; npx ts-node prisma/seed-study-bundles.ts
 *   add  --reset  to delete and rebuild these four products
 *   add  --sample-ratings  to attach placeholder 4-5 star reviews (needs an existing user)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const RESET = process.argv.includes("--reset");
const SAMPLE = process.argv.includes("--sample-ratings");

const GRADES_ALL = ["IX", "X", "XI", "XII"];
const GROUPS_LOW = ["Computer", "Medical"];
const GROUPS_HIGH = ["Computer", "Medical", "Engineering", "Commerce"];
const MEDIUMS = ["English", "Urdu"];
// Explicit SKU codes. slice(0,3) made "Computer" and "Commerce" both "COM", which broke the unique sku.
const GROUP_CODE: Record<string, string> = { Computer: "CS", Medical: "MED", Engineering: "ENG", Commerce: "COM" };
const MEDIUM_CODE: Record<string, string> = { English: "EN", Urdu: "UR" };

const BUNDLES = [
  {
    slug: "past-papers-bundle", name: "Past Papers Bundle", code: "PPB", price: 3299, grades: GRADES_ALL,
    short: "2020–2026 past papers with paper I answer keys",
    desc: "Past papers from 2020 to 2026, organised by subject and session.\nIncludes paper I answer keys so you can mark your own attempts.\nPractise under timed conditions to learn the exam paper pattern.",
    ratings: [5, 5, 4, 5],
  },
  {
    slug: "expert-notes-bundle", name: "Expert Notes Bundle", code: "ENB", price: 2499, grades: ["IX", "X", "XI"],
    short: "Key points, concepts and SLO-wise notes",
    desc: "Key points and core concepts, explained clearly and kept short.\nRelated practice questions to test yourself after each topic.\nSLO-wise notes, so you always know what each lesson covers.",
    ratings: [5, 4, 5, 4],
  },
  {
    slug: "slos-bundle", name: "SLOs Bundle", code: "SLO", price: 899, grades: GRADES_ALL,
    short: "Official, latest syllabus learning outcomes",
    desc: "The official and latest syllabus student learning outcomes.\nEvery topic listed, so you can check what is left to revise.\nPrinted clean and ready to tick off as you study.",
    ratings: [4, 5, 5, 4],
  },
  {
    slug: "model-papers-bundle", name: "Model Papers Bundle", code: "MPB", price: 549, grades: GRADES_ALL,
    short: "Upcoming year model papers for guidance",
    desc: "Model papers for the upcoming exam year, written for guidance.\nFollows the usual paper pattern and marking style.\nUse them for a full practice run before the real exam.",
    ratings: [4, 5, 4, 5],
  },
];

const FILES: Record<string, string> = {
  "past-papers-bundle": "past-papers-bundle",
  "expert-notes-bundle": "expert-notes-bundle",
  "slos-bundle": "slos-bundle",
  "model-papers-bundle": "model-papers-bundle",
};

async function main() {
  const category = await prisma.category.upsert({
    where: { slug: "study-materials" },
    update: {},
    create: { name: "Study Materials", slug: "study-materials", description: "Printed AKU-EB study bundles", isActive: true },
  });

  for (const b of BUNDLES) {
    const existing = await prisma.product.findUnique({ where: { slug: b.slug } });
    if (existing && !RESET) { console.log(`• ${b.name}: already exists, skipped`); continue; }
    if (existing) await prisma.product.delete({ where: { id: existing.id } });

    const product = await prisma.product.create({
      data: {
        name: b.name, slug: b.slug, sku: b.code,
        description: b.desc, shortDescription: b.short,
        regularPrice: b.price + 300, salePrice: b.price,
        categoryId: category.id, isActive: true, isFeatured: true, isBundleDeal: true,
        tags: ["study materials", "aku-eb", "bundle"],
        metaTitle: `${b.name} | Smart Prep Station`, metaDescription: b.short,
      },
    });

    const file = FILES[b.slug];
    await prisma.productMedia.createMany({
      data: [
        { productId: product.id, url: `/models/${file}.jpg`, type: "IMAGE", alt: `${b.name} cover`, sortOrder: 0, isMain: true },
        { productId: product.id, url: `/models/${file}.glb`, type: "MODEL_3D", alt: `${b.name} 3D book`, sortOrder: 1, isMain: false },
      ],
    });

    const gGrade = await prisma.variantGroup.create({ data: { productId: product.id, name: "Grade" } });
    const gGroup = await prisma.variantGroup.create({ data: { productId: product.id, name: "Group" } });
    const gMed = await prisma.variantGroup.create({ data: { productId: product.id, name: "Islamiyat Medium" } });

    const mk = async (groupId: string, values: string[]) => {
      const out: Record<string, string> = {};
      for (const value of values) out[value] = (await prisma.variantOption.create({ data: { groupId, value } })).id;
      return out;
    };
    const grade = await mk(gGrade.id, b.grades);
    const group = await mk(gGroup.id, GROUPS_HIGH);
    const medium = await mk(gMed.id, MEDIUMS);

    let n = 0;
    for (const g of b.grades) {
      const groups = g === "IX" || g === "X" ? GROUPS_LOW : GROUPS_HIGH;
      const mediums: (string | null)[] = g === "IX" || g === "XII" ? MEDIUMS : [null];
      for (const gr of groups) for (const m of mediums) {
        const ids = [grade[g], group[gr], ...(m ? [medium[m]] : [])];
        await prisma.productVariant.create({
          data: {
            productId: product.id, stock: 500, isActive: true,
            sku: [b.code, g, GROUP_CODE[gr], m ? MEDIUM_CODE[m] : null].filter(Boolean).join("-"),
            options: { connect: ids.map((id) => ({ id })) },
          },
        });
        n++;
      }
    }
    console.log(`✓ ${b.name}: ${n} variants`);

    if (SAMPLE) {
      const user = await prisma.user.findFirst();
      if (user) {
        for (const rating of b.ratings) {
          await prisma.review.create({
            data: { productId: product.id, userId: user.id, rating, title: "Sample review", body: "Placeholder rating. Replace with real customer reviews.", isApproved: true },
          });
        }
      } else console.log("  (no user found, sample ratings skipped)");
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());