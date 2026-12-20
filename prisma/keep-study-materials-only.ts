/**
 * One-off cleanup: removes every product that is NOT in the "study-materials" category
 * (this includes products with no category, e.g. the sps-* landing-page books).
 *
 *   Preview:  $env:TS_NODE_COMPILER_OPTIONS='{"module":"CommonJS"}'; npx ts-node prisma/keep-study-materials-only.ts
 *   Apply:    ... prisma/keep-study-materials-only.ts --apply
 *
 * A product that already appears on an order cannot be deleted (it would break order history),
 * so it is archived (isActive = false) instead and no longer shows in the shop.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const apply = process.argv.includes("--apply");

async function main() {
  const keep = await prisma.category.findUnique({ where: { slug: "study-materials" } });
  if (!keep) throw new Error('Category "study-materials" does not exist. Run prisma/seed.ts first.');

  const extra = await prisma.product.findMany({
    where: { OR: [{ categoryId: { not: keep.id } }, { categoryId: null }] },
    select: { id: true, slug: true, name: true },
  });
  const kept = await prisma.product.count({ where: { categoryId: keep.id } });
  console.log(`Keeping ${kept} product(s) in study-materials.`);
  if (!extra.length) return console.log("Nothing to remove.");

  for (const p of extra) console.log(`${apply ? "Removing" : "Would remove"}: ${p.name} (${p.slug})`);
  if (!apply) return console.log(`\nDry run: ${extra.length} product(s) would be removed. Add --apply to delete them.`);

  for (const p of extra) {
    try {
      await prisma.product.delete({ where: { id: p.id } });
      console.log("  deleted", p.slug);
    } catch {
      await prisma.product.update({ where: { id: p.id }, data: { isActive: false } });
      console.log("  archived (it has orders)", p.slug);
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
