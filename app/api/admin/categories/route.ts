import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { categorySchema } from "@/lib/validations/product";
import { slugify } from "@/lib/utils";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";


export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const categories = await prisma.category.findMany({
    include: {
      parent: { select: { id: true, name: true } },
      children: { select: { id: true, name: true } },
      _count: { select: { products: true } },
    },
    orderBy: { name: "asc" },
  });

  return successResponse(categories);
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json();

  if (!body.slug && body.name) {
    body.slug = slugify(body.name);
  }

  const result = categorySchema.safeParse(body);
  if (!result.success) {
    return errorResponse(result.error.issues[0].message, 400);
  }

  const existing = await prisma.category.findUnique({
    where: { slug: result.data.slug },
  });
  if (existing) {
    return errorResponse("A category with this slug already exists.", 409);
  }

  const category = await prisma.category.create({
  data: {
    ...result.data,
    parentId: result.data.parentId || null,
  },
});

  await logAdminAction({
    adminId: (await requireAdmin()).session!.user.id,
    action: "CREATE",
    entity: "Category",
    entityId: category.id,
    after: { name: category.name },
  });

  invalidateCache([CACHE_TAGS.CATEGORIES, CACHE_TAGS.PRODUCTS]);

  return successResponse(category, 201);
}
