import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, errorResponse } from "@/lib/api-response";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS } from "@/lib/db-cache";
import { sortProducts, type OrderableProduct } from "@/lib/productOrder";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const category = searchParams.get("category");
    const minprice = searchParams.get("minprice");
    const maxprice = searchParams.get("maxprice");
    const sort = searchParams.get("sort") || "newest";
    const search = searchParams.get("search");
    const color = searchParams.get("color");
    const size = searchParams.get("size");
    const isFeatured = searchParams.get("isFeatured");
    const isBundleDeal = searchParams.get("isBundleDeal");

    // Deterministic cache key for this query
    const cacheKey = `db:products:list:${searchParams.toString()}`;

    const { products, totalPrice } = await serverCache.getOrSet(
      cacheKey,
      async () => {
        const where: any = { isActive: true };
        if (isFeatured === "true") where.isFeatured = true;
        if (isBundleDeal === "true") where.isBundleDeal = true;

        if (category) {
          const cat = await prisma.category.findUnique({
            where: { slug: category },
            include: { children: true },
          });
          if (cat) {
            const categoryIds = [cat.id, ...cat.children.map((c) => c.id)];
            where.categoryId = { in: categoryIds };
          }
        }

        if (minprice || maxprice) {
          where.OR = [
            {
              salePrice: {
                ...(minprice && { gte: parseFloat(minprice) }),
                ...(maxprice && { lte: parseFloat(maxprice) }),
              },
            },
            {
              AND: [
                { salePrice: null },
                {
                  regularPrice: {
                    ...(minprice && { gte: parseFloat(minprice) }),
                    ...(maxprice && { lte: parseFloat(maxprice) }),
                  },
                },
              ],
            },
          ];
        }

        if (search) {
          where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { shortDescription: { contains: search, mode: "insensitive" } },
            { tags: { has: search.toLowerCase() } },
          ];
        }

        if (color) {
          where.variants = {
            some: {
              options: {
                some: { value: { contains: color, mode: "insensitive" } },
              },
            },
          };
        }

        if (size) {
          where.variants = {
            some: {
              options: {
                some: { value: { contains: size, mode: "insensitive" } },
              },
            },
          };
        }

        const select = {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          regularPrice: true,
          salePrice: true,
          isFeatured: true,
          isBundleDeal: true,
          createdAt: true,
          category: { select: { name: true, slug: true } },
          media: {
            where: { OR: [{ isMain: true }, { type: "MODEL_3D" as const }] },
            orderBy: { sortOrder: "asc" as const },
            take: 3,
            select: { url: true, alt: true, type: true, isMain: true },
          },
          variants: {
            select: { price: true, options: { select: { id: true } } },
          },
          variantGroups: { select: { id: true } },
          _count: { select: { reviews: true, variantGroups: true, variants: true } },
        };

        let dbProducts: any[];
        let dbTotal: number;

        if (sort === "newest") {
          // Default shelf order: bundles first, then Past Papers, Notes, Model Papers, SLOs,
          // then newer products in order of creation (see lib/productOrder.ts).
          const all = await prisma.product.findMany({
            where,
            select: { id: true, name: true, slug: true, isBundleDeal: true, createdAt: true },
          });
          const ordered = sortProducts(all as Array<OrderableProduct & { id: string }>);
          dbTotal = ordered.length;
          const pageIds = ordered.slice((page - 1) * limit, page * limit).map((x) => x.id);
          const rows = await prisma.product.findMany({ where: { id: { in: pageIds } }, select });
          const byId = new Map(rows.map((r) => [r.id, r]));
          dbProducts = pageIds.map((id) => byId.get(id)).filter(Boolean);
        } else {
          const orderBy: any =
            sort === "price-asc"
              ? { regularPrice: "asc" }
              : sort === "price-desc"
              ? { regularPrice: "desc" }
              : sort === "name-asc"
              ? { name: "asc" }
              : { createdAt: "desc" };
          [dbProducts, dbTotal] = await Promise.all([
            prisma.product.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy, select }),
            prisma.product.count({ where }),
          ]);
        }

        const productsWithMeta = dbProducts.map((p: any) => ({
          ...p,
          modelUrl: p.media.find((m: any) => m.type === "MODEL_3D")?.url ?? null,
          media: p.media.filter((m: any) => m.isMain && m.type !== "MODEL_3D").slice(0, 1),
          hasVariants: Boolean(
            (p.variantGroups && p.variantGroups.length > 0) ||
            (p._count?.variantGroups && p._count.variantGroups > 0) ||
            (p.variants && p.variants.length > 1) ||
            (p.variants && p.variants.some((v: any) => v.options && v.options.length > 0))
          ),
        }));

        return { products: productsWithMeta, totalPrice: dbTotal };
      },
      { ttlSeconds: 60, tags: [CACHE_TAGS.PRODUCTS] }
    );

    return paginatedResponse(products, totalPrice, page, limit, {
      "Cache-Control": "public, max-age=30, s-maxage=120, stale-while-revalidate=300",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
