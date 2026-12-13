/**
 * Database Cache Layer (DB Cache)
 * Wraps expensive Prisma database queries with Server Cache + LRU storage.
 * Provides tag-based invalidation so data is always fresh when admin updates occur.
 */

import { prisma } from "@/lib/prisma";
import { serverCache } from "@/lib/cache";

export const CACHE_TAGS = {
  CATEGORIES: "categories",
  SETTINGS: "settings",
  PRODUCTS: "products",
  FEATURED_PRODUCTS: "products:featured",
  BEST_SELLERS: "products:best-sellers",
  NEW_ARRIVALS: "products:new-arrivals",
  TRENDING: "products:trending",
  REVIEWS: "reviews",
} as const;

export function formatProductWithVariants<T extends Record<string, any>>(p: T) {
  const hasVariants = Boolean(
    (p.variantGroups && p.variantGroups.length > 0) ||
    (p._count?.variantGroups && p._count.variantGroups > 0) ||
    (p.variants && p.variants.length > 1) ||
    (p.variants && p.variants.some((v: any) => v.options && v.options.length > 0))
  );
  return {
    ...p,
    hasVariants,
  };
}

/**
 * 1. CACHED CATEGORIES
 * Active categories with subcategories and product counts.
 * TTL: 1 hour (auto-invalidated on admin category create/update/delete)
 */
export async function getCachedCategories() {
  const cacheKey = "db:categories:active";
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      return prisma.category.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          image: true,
          parentId: true,
          _count: { select: { products: true } },
        },
        orderBy: { name: "asc" },
      });
    },
    { ttlSeconds: 3600, tags: [CACHE_TAGS.CATEGORIES] }
  );
}

/**
 * 2. CACHED SITE SETTINGS
 * TTL: 1 hour (auto-invalidated on admin settings update)
 */
export async function getCachedSiteSettings(): Promise<Record<string, any>> {
  const cacheKey = "db:settings:all";
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const settings = await prisma.siteSettings.findMany();
      const result: Record<string, any> = {};
      settings.forEach((s) => {
        result[s.key] = s.value;
      });
      return result;
    },
    { ttlSeconds: 3600, tags: [CACHE_TAGS.SETTINGS] }
  );
}

/**
 * 3. CACHED FEATURED PRODUCTS
 * TTL: 10 minutes (auto-invalidated on product updates)
 */
export async function getCachedFeaturedProducts() {
  const cacheKey = "db:products:featured";
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const prods = await prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        take: 8,
        orderBy: { createdAt: "desc" },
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
      });
      return prods.map(formatProductWithVariants);
    },
    {
      ttlSeconds: 600,
      tags: [CACHE_TAGS.PRODUCTS, CACHE_TAGS.FEATURED_PRODUCTS],
    }
  );
}

/**
 * 4. CACHED BEST SELLERS
 * TTL: 10 minutes (auto-invalidated on product/order updates)
 */
export async function getCachedBestSellers() {
  const cacheKey = "db:products:best-sellers";
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const prods = await prisma.product.findMany({
        where: { isActive: true },
        take: 8,
        orderBy: { soldCount: "desc" },
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          regularPrice: true,
          salePrice: true,
          soldCount: true,
          media: {
            where: { isMain: true },
            take: 1,
            select: { url: true, alt: true },
          },
          variants: { select: { stock: true } },
          variantGroups: { select: { id: true } },
          _count: { select: { reviews: true, variantGroups: true } },
        },
      });
      return prods.map(formatProductWithVariants);
    },
    {
      ttlSeconds: 600,
      tags: [CACHE_TAGS.PRODUCTS, CACHE_TAGS.BEST_SELLERS],
    }
  );
}

/**
 * 5. CACHED NEW ARRIVALS
 * TTL: 10 minutes
 */
export async function getCachedNewArrivals() {
  const cacheKey = "db:products:new-arrivals";
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const prods = await prisma.product.findMany({
        where: { isActive: true },
        take: 8,
        orderBy: { createdAt: "desc" },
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
      });
      return prods.map(formatProductWithVariants);
    },
    {
      ttlSeconds: 600,
      tags: [CACHE_TAGS.PRODUCTS, CACHE_TAGS.NEW_ARRIVALS],
    }
  );
}

/**
 * 6. CACHED TRENDING PRODUCTS
 * TTL: 10 minutes
 */
export async function getCachedTrending() {
  const cacheKey = "db:products:trending";
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const prods = await prisma.product.findMany({
        where: { isActive: true },
        take: 8,
        orderBy: { viewCount: "desc" },
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          regularPrice: true,
          salePrice: true,
          viewCount: true,
          soldCount: true,
          media: {
            where: { isMain: true },
            take: 1,
            select: { url: true, alt: true },
          },
          variants: { select: { stock: true } },
          variantGroups: { select: { id: true } },
          _count: { select: { reviews: true, variantGroups: true } },
        },
      });
      return prods.map(formatProductWithVariants);
    },
    {
      ttlSeconds: 600,
      tags: [CACHE_TAGS.PRODUCTS, CACHE_TAGS.TRENDING],
    }
  );
}

/**
 * 7. CACHED PRODUCT BY SLUG (Full details for product page)
 * TTL: 15 minutes
 */
export async function getCachedProductBySlug(slug: string) {
  const cacheKey = `db:product:slug:${slug}`;
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const product = await prisma.product.findUnique({
        where: { slug, isActive: true },
        include: {
          category: {
            include: { parent: { select: { name: true, slug: true } } },
          },
          media: { orderBy: { sortOrder: "asc" } },
          variantGroups: {
            include: {
              options: {
                select: {
                  id: true,
                  value: true,
                  colorHex: true,
                  imageUrl: true,
                  imageMediaId: true,
                },
              },
            },
          },
          variants: {
            where: { isActive: true },
            include: { options: true },
          },
          reviews: {
            where: { isApproved: true },
            include: { user: { select: { name: true, image: true } } },
            orderBy: { createdAt: "desc" },
            take: 10,
          },
          _count: { select: { reviews: true } },
        },
      });

      if (!product) return null;

      const related = await prisma.product.findMany({
        where: { categoryId: product.categoryId, id: { not: product.id } },
        take: 6,
        select: {
          id: true,
          name: true,
          slug: true,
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
      });

      const avgRating =
        product.reviews.length > 0
          ? product.reviews.reduce((sum, r) => sum + r.rating, 0) /
            product.reviews.length
          : 0;

      return {
        ...product,
        avgRating: Math.round(avgRating * 10) / 10,
        related: related.map(formatProductWithVariants),
      };
    },
    {
      ttlSeconds: 900,
      tags: [CACHE_TAGS.PRODUCTS, `product:${slug}`],
    }
  );
}

/**
 * 8. CACHED RELATED PRODUCTS
 * TTL: 15 minutes
 */
export async function getCachedRelatedProducts(
  categoryId: string,
  excludeId: string
) {
  const cacheKey = `db:products:related:${categoryId}:${excludeId}`;
  return serverCache.getOrSet(
    cacheKey,
    async () => {
      const prods = await prisma.product.findMany({
        where: {
          categoryId,
          isActive: true,
          id: { not: excludeId },
        },
        take: 8,
        orderBy: { soldCount: "desc" },
        select: {
          id: true,
          name: true,
          slug: true,
          regularPrice: true,
          salePrice: true,
          soldCount: true,
          media: {
            where: { isMain: true },
            take: 1,
            select: { url: true, alt: true },
          },
          variants: { select: { stock: true } },
          variantGroups: { select: { id: true } },
          _count: { select: { reviews: true, variantGroups: true } },
        },
      });
      return prods.map(formatProductWithVariants);
    },
    {
      ttlSeconds: 900,
      tags: [CACHE_TAGS.PRODUCTS],
    }
  );
}

/**
 * Invalidate cached items by tags
 * Call this whenever an admin creates, updates, or deletes records.
 */
export function invalidateCache(tags: string[]) {
  return serverCache.invalidateTags(tags);
}
