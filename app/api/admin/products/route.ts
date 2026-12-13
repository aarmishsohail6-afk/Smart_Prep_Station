import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse, paginatedResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { productSchema } from "@/lib/validations/product";
import { slugify } from "@/lib/utils";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const stock = searchParams.get("stock");
  const search = searchParams.get("search");

  const where: any = {};

  if (category) where.categoryId = category;
  if (status === "active") where.isActive = true;
  if (status === "inactive") where.isActive = false;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { sku: { contains: search, mode: "insensitive" } },
    ];
  }
  if (stock === "out") {
    where.variants = { every: { stock: 0 } };
  } else if (stock === "low") {
    where.variants = { some: { stock: { gt: 0, lte: 5 } } };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { id: true, name: true } },
        media: { where: { isMain: true }, take: 1 },
        variants: { select: { stock: true, price: true } },
        _count: { select: { reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);

  return paginatedResponse(products, total, page, limit);
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  const body = await req.json();

  if (!body.slug && body.name) {
    body.slug = slugify(body.name);
  }

  const result = productSchema.safeParse(body);
  if (!result.success) {
    console.log("Validation issues:", result.error.issues);
    return errorResponse(result.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const existing = await prisma.product.findUnique({
    where: { slug: result.data.slug },
  });
  if (existing) {
    return errorResponse("A product with this slug already exists.", 409);
  }

  const { stock, categoryId, ...productData } = result.data;

  const product = await prisma.product.create({
    data: {
      ...productData,
      category: categoryId
        ? { connect: { id: categoryId } }
        : undefined,
    },
  });

  // Stock ke liye default variant create karo
  if (stock !== undefined && stock >= 0) {
    await prisma.productVariant.create({
      data: {
        productId: product.id,
        stock: stock,
        isActive: true,
      },
    });
  }

  // Invalidate products cache
  invalidateCache([CACHE_TAGS.PRODUCTS]);

  await logAdminAction({
    adminId: session!.user.id,
    action: "CREATE",
    entity: "Product",
    entityId: product.id,
    after: { name: product.name, slug: product.slug },
  });

  return successResponse(product, 201);
}
