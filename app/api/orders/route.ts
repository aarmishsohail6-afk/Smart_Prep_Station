import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { formatShippingAddress } from "@/lib/formatAddress";
import { createOrderSchema } from "@/lib/validations/order";
import { generateOrderNumber, calculateOrdertotalPrice, formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, DEFAULT_SHIPPING_COST } from "@/lib/constants";
import { processPayment } from "@/lib/payments/paymentFactory";
import { sendOrderConfirmationEmail, sendAdminNewOrderNotification } from "@/lib/email-templates";
import { createAdminNotification, createCustomerNotification } from "@/lib/notifications";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";
import { serverCache } from "@/lib/cache";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 15, 60_000);
  if (limited) return limited;

  const session = await auth();

  try {
    const body = await req.json();
    const result = createOrderSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    const { items, contact, shipping, areaName, deliveryFee, mapLocation, paymentMethod, couponCode, notes } = result.data;

    // 1. Validate stock for each item
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: {
        variants: {
          // Include variant options so we can build the human-readable label
          include: {
            options: true,
          },
        },
      },
    });

    const unavailableItems: { productId: string; name: string; reason: string }[] = [];
    let subtotal = 0;

    const orderItemsData: any[] = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);

      if (!product || !product.isActive) {
        unavailableItems.push({
          productId: item.productId,
          name: product?.name || "Unknown product",
          reason: "Product no longer available",
        });
        continue;
      }

      let price = product.salePrice ?? product.regularPrice;
      let availableStock = Infinity;
      let variant = null;

      if (item.variantId) {
        variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          unavailableItems.push({
            productId: item.productId,
            name: product.name,
            reason: "Selected variant no longer available",
          });
          continue;
        }
        price = variant.price ?? price;
        availableStock = variant.stock;
      } else if (product.variants.length > 0) {
        availableStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
      }

      if (availableStock < item.quantity) {
        unavailableItems.push({
          productId: item.productId,
          name: product.name,
          reason: `Only ${availableStock} left in stock`,
        });
        continue;
      }

      subtotal += price * item.quantity;

      // Build the human-readable variant label from the variant's options,
      // e.g. "Red / XL". This is stored in variantSnapshot so it survives
      // even if the variant is later deleted or edited.
      const variantLabel = variant?.options?.length
        ? variant.options.map((o: any) => o.value).join(" / ")
        : null;

      orderItemsData.push({
        productId: item.productId,
        variantId: item.variantId ?? null,
        productName: product.name,
        // Store both the sku for internal reference AND the display label
        variantSnapshot: variant
          ? { sku: variant.sku ?? null, variantName: variantLabel }
          : null,
        unitPrice: price,
        quantity: item.quantity,
        totalPrice: price * item.quantity,
      });
    }

    if (unavailableItems.length > 0) {
      return errorResponse(
        "Some items in your cart are no longer available.",
        409,
        { unavailableItems }
      );
    }

    // 2. Validate coupon if provided
    let discount = 0;
    let freeShippingFromCoupon = false;
    let validatedCoupon: any = null;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });

      if (coupon && coupon.isActive) {
        const now = new Date();
        const notExpired = !coupon.expiresAt || now <= coupon.expiresAt;
        const started = !coupon.startsAt || now >= coupon.startsAt;
        const underLimit = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit;
        const meetsMin = !coupon.minOrderAmount || subtotal >= coupon.minOrderAmount;

        if (notExpired && started && underLimit && meetsMin) {
          if (coupon.type === "PERCENTAGE") {
            discount = (subtotal * coupon.value) / 100;
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
              discount = coupon.maxDiscount;
            }
          } else if (coupon.type === "FIXED") {
            discount = Math.min(coupon.value, subtotal);
          } else if (coupon.type === "FREE_SHIPPING") {
            freeShippingFromCoupon = true;
          }
          validatedCoupon = coupon;
        }
      }
    }

    discount = Math.round(discount);

    // 3. Calculate shipping & total
    const isShippingCalculated = !!areaName;
    const actualDeliveryFee = isShippingCalculated ? (deliveryFee ?? 0) : DEFAULT_SHIPPING_COST;
    const baseShipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : actualDeliveryFee;
    const shippingCost = freeShippingFromCoupon ? 0 : baseShipping;
    const tax = 0;
    const total = Math.max(subtotal + shippingCost + tax - discount, 0);

    const orderNumber = generateOrderNumber();

    // 4. Create order in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id || null,
          guestEmail: session?.user ? null : contact.email,
          guestName: session?.user ? null : contact.fullName,
          guestPhone: session?.user ? null : contact.phone,
          subtotal,
          shippingCost,
          tax,
          discount,
          total,
          paymentMethod: paymentMethod as any,
          paymentStatus: "PENDING",
          status: "PENDING",
          notes,
          couponCode: validatedCoupon?.code || null,
          items: {
            create: orderItemsData,
          },
          address: {
            create: {
              fullName: shipping.fullName,
              phone: shipping.phone,
              country: shipping.country,
              city: shipping.city,
              address: shipping.address,
              areaName: areaName || null,
              latitude: mapLocation?.latitude ?? null,
              longitude: mapLocation?.longitude ?? null,
              mapAddress: mapLocation && !/^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(mapLocation.mapAddress) ? mapLocation.mapAddress : null,
            },
          },
          statusHistory: {
            create: { status: "PENDING", note: "Order placed" },
          },
        },
        include: {
          items: true,
          address: true,
        },
      });

      // Decrement stock
      for (const item of items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { increment: item.quantity } },
        });
      }

      // Record coupon usage
      if (validatedCoupon) {
        await tx.coupon.update({
          where: { id: validatedCoupon.id },
          data: { usedCount: { increment: 1 } },
        });
        await tx.couponUsage.create({
          data: {
            couponId: validatedCoupon.id,
            userId: session?.user?.id || null,
            orderId: newOrder.id,
          },
        });
      }

      // Clear DB cart if logged in
      if (session?.user) {
        await tx.cartItem.deleteMany({ where: { userId: session.user.id } });
      }

      // Save address to user's address book if requested
      if (session?.user && result.data.shipping.saveAddress) {
        const existingAddresses = await tx.address.count({
          where: { userId: session.user.id },
        });
        await tx.address.create({
          data: {
            userId: session.user.id,
            fullName: shipping.fullName,
            phone: shipping.phone,
            country: shipping.country,
            city: shipping.city,
            address: shipping.address,
            isDefault: existingAddresses === 0,
          },
        });
      }

      return newOrder;
    });

    invalidateCache([CACHE_TAGS.PRODUCTS]);

    // 5. Process payment
    const paymentResult = await processPayment(paymentMethod as any, {
      orderId: order.id,
      amount: total,
    });

    // 6. Send confirmation email
    // Pull variantName from variantSnapshot where we stored it above.
    const addressText =
      formatShippingAddress({ address: shipping.address, areaName, city: shipping.city, country: shipping.country }) +
      (mapLocation
        ? ` (Map pin: https://www.google.com/maps/search/?api=1&query=${mapLocation.latitude},${mapLocation.longitude})`
        : "");

    const orderForClient = {
      ...order,
      items: orderItemsData.map((item: any, idx: number) => ({
        id: `item-${idx}`,
        productName: item.productName,
        variantName: item.variantSnapshot?.variantName ?? null,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        totalPrice: item.totalPrice,
      })),
      address: {
        ...shipping,
        areaName: areaName || null,
        latitude: mapLocation?.latitude ?? null,
        longitude: mapLocation?.longitude ?? null,
        mapAddress: mapLocation?.mapAddress ?? null,
      },
    };

    // Preload order into serverCache so confirmation page loads instantaneously
    serverCache.set(
      `db:order:${order.id}`,
      orderForClient,
      { ttlSeconds: 600, tags: [`order:${order.id}`] }
    );

    // Run emails, notifications, and affiliate commission in the background (non-blocking)
    (async () => {
      try {
        // Send emails
        sendOrderConfirmationEmail({
          to: contact.email,
          orderNumber: order.orderNumber,
          customerName: contact.fullName,
          items: orderItemsData.map((i: any) => ({
            productName: i.productName,
            variantName: (i.variantSnapshot as any)?.variantName ?? null,
            quantity: i.quantity,
            price: i.unitPrice,
            total: i.totalPrice,
          })),
          total,
          subtotal,
          shippingCost,
          discount,
          address: addressText,
        }).catch((err) => console.error("Email send failed:", err));

        sendAdminNewOrderNotification({
          orderNumber: order.orderNumber,
          customerName: contact.fullName,
          customerEmail: contact.email,
          customerPhone: contact.phone,
          items: orderItemsData.map((i: any) => ({
            productName: i.productName,
            quantity: i.quantity,
            total: i.totalPrice,
          })),
          total,
          shippingAddress: addressText,
        }).catch((err) => console.error("Admin notification failed:", err));

        createAdminNotification({
          type: "new_order",
          title: "New Order Received",
          message: `Order ${order.orderNumber} from ${contact.fullName} — ${formatPrice(total)}`,
          link: `/admin/orders/${order.id}`,
        }).catch(() => {});

        if (session?.user) {
          createCustomerNotification({
            userId: session.user.id,
            type: "order_placed",
            title: "Order Placed Successfully!",
            message: `Your order ${order.orderNumber} has been placed and is being processed.`,
            link: `/account/orders/${order.id}`,
          }).catch(() => {});
        }

        // Affiliate commission handling
        const cookieHeader = req.headers.get("cookie") || "";
        const affiliateCookieMatch = cookieHeader.match(/affiliate_ref=([^;]+)/);
        const rawCookie = affiliateCookieMatch ? decodeURIComponent(affiliateCookieMatch[1]) : null;

        if (rawCookie) {
          let affiliateCode = rawCookie;
          let targetSlug = "storewide";

          if (rawCookie.includes(":")) {
            const parts = rawCookie.split(":");
            affiliateCode = parts[0];
            targetSlug = parts[1];
          }

          const affiliate = await prisma.affiliate.findUnique({
            where: { affiliateCode },
            select: { id: true, status: true },
          });

          if (affiliate && affiliate.status === "ACTIVE") {
            let commissionableAmount = 0;

            if (targetSlug === "storewide") {
              commissionableAmount = subtotal;
            } else {
              for (const item of orderItemsData) {
                const product = products.find((p) => p.id === item.productId);
                if (product && product.slug === targetSlug) {
                  commissionableAmount += item.totalPrice;
                }
              }
            }

            if (commissionableAmount > 0) {
              const COMMISSION_RATE = 2.5;
              const commissionAmount = Math.round((commissionableAmount * COMMISSION_RATE) / 100);

              let affiliatedProductName = "Multiple Products";
              if (targetSlug !== "storewide") {
                const affiliatedItem = orderItemsData.find((i: any) => {
                  const p = products.find((prod) => prod.id === i.productId);
                  return p && p.slug === targetSlug;
                });
                if (affiliatedItem) {
                  affiliatedProductName = affiliatedItem.productName;
                }
              }

              await prisma.order.update({
                where: { id: order.id },
                data: { affiliateCode },
              });

              await prisma.affiliateCommission.create({
                data: {
                  affiliateId: affiliate.id,
                  orderId: order.id,
                  productName: affiliatedProductName,
                  orderValue: commissionableAmount,
                  commissionRate: COMMISSION_RATE,
                  commissionAmount,
                  status: "PENDING",
                },
              });
            }
          }
        }
      } catch (bgErr) {
        console.error("Background task error after order:", bgErr);
      }
    })();

    return successResponse(
      {
        orderId: order.id,
        orderNumber: order.orderNumber,
        totalPrice: total,
        paymentResult,
        order: orderForClient,
      },
      201
    );
  } catch (error: any) {
    console.error("Order creation error:", error);
    return errorResponse(error.message || "Failed to create order", 500);
  }
}
