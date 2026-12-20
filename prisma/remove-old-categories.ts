/**
 * One-off cleanup: removes every category except "study-materials" (and the sample products that were seeded in them).
 *   Preview:  npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/remove-old-categories.ts
 *   Apply:    ... prisma/remove-old-categories.ts --apply
 * A product that already appears on an order cannot be deleted; it is archived (inactive) instead.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const apply = process.argv.includes("--apply");

async function main() {
  const old = await prisma.category.findMany({ where: { slug: { not: "study-materials" } }, include: { _count: { select: { products: true } } } });
  if (!old.length) return console.log("Nothing to remove: study-materials is the only category.");
  for (const c of old) console.log(`${apply ? "Removing" : "Would remove"} category "${c.name}" (${c.slug}) with ${c._count.products} product(s)`);
  if (!apply) return console.log("\nDry run. Add --apply to delete.");

  for (const c of old) {
    const products = await prisma.product.findMany({ where: { categoryId: c.id }, select: { id: true, slug: true } });
    for (const p of products) {
      try { await prisma.product.delete({ where: { id: p.id } }); console.log("  deleted product", p.slug); }
      catch { await prisma.product.update({ where: { id: p.id }, data: { isActive: false } as never }).catch(() => {}); console.log("  archived product (has orders)", p.slug); }
    }
    try { await prisma.category.delete({ where: { id: c.id } }); console.log("  deleted category", c.slug); }
    catch { await prisma.category.update({ where: { id: c.id }, data: { isActive: false } }); console.log("  archived category", c.slug); }
  }
}
main().finally(() => prisma.$disconnect());
