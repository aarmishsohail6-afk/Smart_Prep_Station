import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { productSchema } from "@/lib/validations/product";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      category: true,
      media: { orderBy: { sortOrder: "asc" } },
      variantGroups: { include: { options: true } },
      variants: { include: { options: true } },
      productTags: { include: { tag: true } },
    },
  });

  if (!product) return errorResponse("Product not found", 404);

  return successResponse(product);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  const body = await req.json();
  const result = productSchema.safeParse(body);
  if (!result.success) {
    console.log("Validation issues:", result.error.issues);
    return errorResponse(result.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const before = await prisma.product.findUnique({ where: { id: params.id } });

  const { stock, categoryId, ...productData } = result.data;
  const updateData: any = { ...productData };
  if (categoryId !== undefined) {
    if (categoryId) {
      updateData.category = { connect: { id: categoryId } };
    } else {
      updateData.category = { disconnect: true };
    }
  }

  const product = await prisma.product.update({
    where: { id: params.id },
    data: updateData,
  });

  if (stock !== undefined) {
    const hasGroups = await prisma.variantGroup.count({ where: { productId: params.id } });
    if (hasGroups === 0) {
      // ONLY update main stock if this is a simple product with no variant groups
      const variantCount = await prisma.productVariant.count({ where: { productId: params.id } });
      if (variantCount > 0) {
        await prisma.productVariant.updateMany({
          where: { productId: params.id },
          data: { stock },
        });
      } else {
        await prisma.productVariant.create({
          data: { productId: params.id, stock, isActive: true },
        });
      }
    }
  }

    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "Product",
      entityId: params.id,
      before: { name: before?.name, isActive: before?.isActive },
      after: { name: product.name, isActive: product.isActive },
    });

    invalidateCache([CACHE_TAGS.PRODUCTS, `product:${product.slug}`]);

    return successResponse(product);
  }

  export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
  ) {
    const { error, session } = await requireAdmin();
    if (error) return error;

    const product = await prisma.product.findUnique({
      where: { id: params.id },
    });

    if (!product) return errorResponse("Product not found", 404);

    await prisma.product.update({
      where: { id: params.id },
      data: { isActive: false },
    });

    await logAdminAction({
      adminId: session!.user.id,
      action: "DELETE",
      entity: "Product",
      entityId: params.id,
      before: { name: product.name },
    });

    invalidateCache([CACHE_TAGS.PRODUCTS, `product:${product.slug}`]);

    return successResponse({ message: "Product deactivated successfully." });
  }
