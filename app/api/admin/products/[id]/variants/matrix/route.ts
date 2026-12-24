import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";
import { planMatrixSave, runPool } from "@/lib/variant-matrix";

export const maxDuration = 60;

/**
 * Saves the variant combinations table.
 * The old version rewrote every row one by one inside a single 30s transaction, which timed out on
 * products with ~100 combinations. Now only rows that changed are written, a few at a time.
 * (Not one big transaction: if something fails half way, just press Save again, it picks up the rest.)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { variants } = await req.json();
  // variants: Array<{ id?: string, optionIds: string[], price?: number, sku?: string, isActive?: boolean }>
  if (!Array.isArray(variants)) {
    return errorResponse("variants must be an array", 400);
  }

  const productId = params.id;

  try {
    const existing = await prisma.productVariant.findMany({
      where: { productId },
      select: { id: true, price: true, sku: true, image: true, isActive: true, options: { select: { id: true } } },
    });

    const { creates, updates, unknownIds, unchanged } = planMatrixSave(existing, variants);
    if (unknownIds.length) {
      return errorResponse(
        "Some combinations no longer exist (they may have been deleted). Reload the page and try again.",
        409
      );
    }

    await runPool(updates, 6, async (u) => {
      await prisma.productVariant.update({
        where: { id: u.id },
        data: {
          ...u.data,
          ...(u.optionIds ? { options: { set: u.optionIds.map((id) => ({ id })) } } : {}),
        },
        select: { id: true },
      });
    });

    await runPool(creates, 6, async (v) => {
      await prisma.productVariant.create({
        data: {
          productId,
          price: v.price ?? null,
          sku: v.sku || null,
          image: v.image || null,
          isActive: v.isActive ?? true,
          options: { connect: v.optionIds.map((id: string) => ({ id })) },
        },
        select: { id: true },
      });
    });

    invalidateCache([CACHE_TAGS.PRODUCTS]);
    return successResponse({ created: creates.length, updated: updates.length, unchanged });
  } catch (e: any) {
    invalidateCache([CACHE_TAGS.PRODUCTS]); // some rows may already have been saved
    if (e?.code === "P2002") {
      return errorResponse("Two combinations have the same SKU. Each SKU must be unique, so change or clear the duplicate and save again.", 409);
    }
    console.error("Variant matrix save failed:", e?.message);
    return errorResponse("Saving the combinations failed part-way. Press Save again to finish; rows already saved are skipped.", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { variantId } = await req.json();
  await prisma.productVariant.delete({ where: { id: variantId } });

  invalidateCache([CACHE_TAGS.PRODUCTS]);
  return successResponse({ deleted: variantId });
}
