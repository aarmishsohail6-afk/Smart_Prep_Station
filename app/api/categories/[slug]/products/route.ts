import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, errorResponse } from "@/lib/api-response";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS, formatProductWithVariants } from "@/lib/db-cache";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const sort = searchParams.get("sort") || "newest";
    const minprice = searchParams.get("minprice");
    const maxprice = searchParams.get("maxprice");
    const inStock = searchParams.get("inStock");

    const cacheKey = `db:category:${params.slug}:products:${searchParams.toString()}`;

    const cachedData = await serverCache.getOrSet(
      cacheKey,
      async () => {
        const category = await prisma.category.findUnique({
          where: { slug: params.slug },
          include: { children: true },
        });

        if (!category) return null;

        const categoryIds = [category.id, ...category.children.map((c) => c.id)];

        const where: any = {
          categoryId: { in: categoryIds },
          isActive: true,
        };

        if (minprice || maxprice) {
          where.regularPrice = {
            ...(minprice && { gte: parseFloat(minprice) }),
            ...(maxprice && { lte: parseFloat(maxprice) }),
          };
        }

        if (inStock === "true") {
          where.variants = { some: { stock: { gt: 0 } } };
        }

        const orderBy: any =
          sort === "newest"
            ? { createdAt: "desc" }
            : sort === "price-asc"
            ? { regularPrice: "asc" }
            : sort === "price-desc"
            ? { regularPrice: "desc" }
            : sort === "name-asc"
            ? { name: "asc" }
            : { createdAt: "desc" };

        const [products, totalPrice] = await Promise.all([
          prisma.product.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy,
            select: {
              id: true,
              name: true,
              slug: true,
              shortDescription: true,
              regularPrice: true,
              salePrice: true,
              media: {
                where: { isMain: true },
                take: 1,
                select: { url: true, alt: true },
              },
              variants: { select: { stock: true } },
              variantGroups: { select: { id: true } },
              _count: { select: { reviews: true, variantGroups: true } },
            },
          }),
          prisma.product.count({ where }),
        ]);

        return { products: products.map(formatProductWithVariants), totalPrice };
      },
      { ttlSeconds: 60, tags: [CACHE_TAGS.CATEGORIES, CACHE_TAGS.PRODUCTS] }
    );

    if (!cachedData) return errorResponse("Category not found", 404);

    return paginatedResponse(
      cachedData.products,
      cachedData.totalPrice,
      page,
      limit,
      {
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      }
    );
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
