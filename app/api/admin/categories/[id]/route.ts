import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { categorySchema } from "@/lib/validations/product";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const category = await prisma.category.findUnique({
    where: { id: params.id },
    include: {
      parent: true,
      children: true,
      _count: { select: { products: true } },
    },
  });

  if (!category) return errorResponse("Category not found", 404);

  return successResponse(category);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = categorySchema.safeParse(body);
    if (!result.success) {
      return errorResponse(result.error.issues[0].message, 400);
    }

    const before = await prisma.category.findUnique({ where: { id: params.id } });

    const category = await prisma.category.update({
      where: { id: params.id },
      data: {
        ...result.data,
        parentId: result.data.parentId || null,
      },
    });

    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "Category",
      entityId: params.id,
      before: { name: before?.name, isActive: before?.isActive },
      after: { name: category.name, isActive: category.isActive },
    });

    invalidateCache([CACHE_TAGS.CATEGORIES, CACHE_TAGS.PRODUCTS]);

    return successResponse(category);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const category = await prisma.category.findUnique({
    where: { id: params.id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) return errorResponse("Category not found", 404);

  // Soft delete — set isActive to false
  await prisma.category.update({
    where: { id: params.id },
    data: { isActive: false },
  });

  invalidateCache([CACHE_TAGS.CATEGORIES, CACHE_TAGS.PRODUCTS]);

  return successResponse({ message: "Category deactivated successfully." });
}
