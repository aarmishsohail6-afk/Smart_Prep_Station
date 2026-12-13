import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse, paginatedResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import { z } from "zod";
import { createAdminNotification } from "@/lib/notifications";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS } from "@/lib/db-cache";

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  body: z.string().optional(),
  images: z.array(z.string()).optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const ratingFilter = searchParams.get("rating");

    const cacheKey = `product:reviews:${params.slug}:${searchParams.toString()}`;

    const cachedData = await serverCache.getOrSet(
      cacheKey,
      async () => {
        const product = await prisma.product.findUnique({
          where: { slug: params.slug },
          select: { id: true },
        });

        if (!product) return null;

        const where: any = { productId: product.id, isApproved: true };
        if (ratingFilter) where.rating = parseInt(ratingFilter);

        const [reviews, totalPrice] = await Promise.all([
          prisma.review.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            include: { user: { select: { name: true, image: true } } },
            orderBy: { createdAt: "desc" },
          }),
          prisma.review.count({ where }),
        ]);

        return {
          reviews: reviews.map((r) => ({
            ...r,
            user: { name: maskName(r.user.name), image: r.user.image },
          })),
          totalPrice,
        };
      },
      { ttlSeconds: 180, tags: [CACHE_TAGS.REVIEWS, CACHE_TAGS.PRODUCTS] }
    );

    if (!cachedData) return errorResponse("Product not found", 404);

    return paginatedResponse(
      cachedData.reviews,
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

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const product = await prisma.product.findUnique({
      where: { slug: params.slug },
      select: { id: true },
    });

    if (!product) return errorResponse("Product not found", 404);

    const body = await req.json();
    const result = reviewSchema.safeParse(body);
    if (!result.success) {
      return errorResponse(result.error.issues[0].message, 400);
    }

    // One review per product per user
    const existing = await prisma.review.findFirst({
      where: { productId: product.id, userId: session!.user.id },
    });

    if (existing) {
      return errorResponse("You have already reviewed this product.", 409);
    }

    // Check if verified purchase
    const hasOrdered = await prisma.orderItem.findFirst({
      where: {
        productId: product.id,
        order: { userId: session!.user.id, status: "DELIVERED" },
      },
    });

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        userId: session!.user.id,
        rating: result.data.rating,
        title: result.data.title,
        body: result.data.body,
        images: result.data.images || [],
        isVerifiedPurchase: !!hasOrdered,
        isApproved: false,
      },
    });

    // Notify admins of new review
    createAdminNotification({
      type: "new_review",
      title: "New Review Pending",
      message: `A new ${result.data.rating}-star review is waiting for approval.`,
      link: "/admin/reviews",
    }).catch(() => {});

    return successResponse(
      { ...review, message: "Review submitted! It will be visible after approval." },
      201
    );
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

function maskName(name: string | null): string {
  if (!name) return "Anonymous";
  const parts = name.split(" ");
  if (parts.length === 1) return parts[0][0] + "***";
  return parts[0] + " " + parts[1][0] + ".";
}
