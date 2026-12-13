import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { code, orderAmount } = await req.json();

    if (!code) return errorResponse("Coupon code is required", 400);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!coupon) {
      return errorResponse("Invalid coupon code", 404);
    }

    if (!coupon.isActive) {
      return errorResponse("This coupon is no longer active", 400);
    }

    const now = new Date();

    if (coupon.startsAt && now < coupon.startsAt) {
      return errorResponse("This coupon is not yet active", 400);
    }

    if (coupon.expiresAt && now > coupon.expiresAt) {
      return errorResponse("This coupon has expired", 400);
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return errorResponse("This coupon has reached its usage limit", 400);
    }

    if (coupon.minOrderAmount && orderAmount < coupon.minOrderAmount) {
      return errorResponse(
        `Minimum order amount of Rs. ${coupon.minOrderAmount} required for this coupon`,
        400
      );
    }

    // Check per-user usage limit (one use per user)
    const session = await auth();
    if (session?.user) {
      const existingUsage = await prisma.couponUsage.findFirst({
        where: { couponId: coupon.id, userId: session.user.id },
      });
      if (existingUsage) {
        return errorResponse("You have already used this coupon", 400);
      }
    }

    let discount = 0;
    let freeShipping = false;

    if (coupon.type === "PERCENTAGE") {
      discount = (orderAmount * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else if (coupon.type === "FIXED") {
      discount = Math.min(coupon.value, orderAmount);
    } else if (coupon.type === "FREE_SHIPPING") {
      discount = 0;
      freeShipping = true;
    }

    return successResponse({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount: Math.round(discount),
      freeShipping,
      message: `Coupon applied! You saved ${
        coupon.type === "FREE_SHIPPING"
          ? "on shipping"
          : `Rs. ${Math.round(discount)}`
      }`,
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
