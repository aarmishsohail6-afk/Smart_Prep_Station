import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, errorResponse } from "@/lib/api-response";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS, formatProductWithVariants } from "@/lib/db-cache";
import { sortProducts, type OrderableProduct } from "@/lib/productOrder";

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

        const select = {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          regularPrice: true,
          salePrice: true,
          isBundleDeal: true,
          createdAt: true,
          media: {
            where: { isMain: true },
            take: 1,
            select: { url: true, alt: true },
          },
          variants: { select: { id: true } },
          variantGroups: { select: { id: true } },
          _count: { select: { reviews: true, variantGroups: true } },
        };

        let products: any[];
        let totalPrice: number;

        if (sort === "newest") {
          // Bundles first, then Past Papers, Notes, Model Papers, SLOs, then newer products by creation.
          const all = await prisma.product.findMany({
            where,
            select: { id: true, name: true, slug: true, isBundleDeal: true, createdAt: true },
          });
          const ordered = sortProducts(all as Array<OrderableProduct & { id: string }>);
          totalPrice = ordered.length;
          const pageIds = ordered.slice((page - 1) * limit, page * limit).map((x) => x.id);
          const rows = await prisma.product.findMany({ where: { id: { in: pageIds } }, select });
          const byId = new Map(rows.map((r) => [r.id, r]));
          products = pageIds.map((id) => byId.get(id)).filter(Boolean);
        } else {
          const orderBy: any =
            sort === "price-asc"
              ? { regularPrice: "asc" }
              : sort === "price-desc"
              ? { regularPrice: "desc" }
              : sort === "name-asc"
              ? { name: "asc" }
              : { createdAt: "desc" };
          [products, totalPrice] = await Promise.all([
            prisma.product.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy, select }),
            prisma.product.count({ where }),
          ]);
        }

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
