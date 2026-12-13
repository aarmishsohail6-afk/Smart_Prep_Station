"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { useWishlistStore } from "@/store/wishlist";
import { ShoppingCart, Plus, Minus, Trash2, Heart, ArrowRight, Truck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, DEFAULT_SHIPPING_COST } from "@/lib/constants";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCartStore();
  const { addItem: addToWishlist } = useWishlistStore();

  const subtotal = total();
  const { areaName, deliveryFee } = useCheckoutStore();
  const isShippingCalculated = !!areaName;
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (isShippingCalculated ? deliveryFee : 0);
  const amountToFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;

  function saveForLater(item: any) {
    addToWishlist({
      id: item.productId,
      productId: item.productId,
      name: item.name,
      price: item.unitPrice,
      image: item.image,
    });
    removeItem(item.id);
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#161A35] flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-20 h-20 text-[#9995AD] mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-[#C9C6D6] mb-2">
            Your cart is empty
          </h1>
          <p className="text-[#C9C6D6] mb-6">
            Looks like you haven&apos;t added anything yet.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-8 rounded-full transition-colors hover:shadow-sps-glow"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-5xl mx-auto px-4 py-6 md:py-12">
        <h1 className="text-2xl font-bold text-[#C9C6D6] mb-8">
          Shopping Cart ({items.length})
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 md:gap-4 p-3 md:p-4 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl"
              >
                <div className="w-28 h-[120px] md:w-32 md:h-[136px] bg-[#101329] rounded-xl overflow-hidden shrink-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                  <h3 className="text-[#C9C6D6] font-medium text-sm md:text-base leading-tight md:leading-normal line-clamp-2 md:line-clamp-none">{item.name}</h3>
                  {item.variant && (
                    <p className="text-[#9995AD] text-sm">{item.variant}</p>
                  )}
                  <p className="text-[#C8FF1F] font-bold mt-1">
                    {formatPrice(item.unitPrice)}
                  </p>
                </div>

                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <div className="flex items-center gap-0 bg-[#101329] rounded-lg overflow-hidden">
                      <button
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.id, item.quantity - 1)
                            : removeItem(item.id)
                        }
                        className="w-11 h-11 md:w-8 md:h-8 shrink-0 flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 md:w-10 text-center text-[#C9C6D6] text-sm shrink-0">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-11 h-11 md:w-8 md:h-8 shrink-0 flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-full flex items-center justify-between mt-2 md:mt-0 md:w-auto md:flex-1 md:justify-end md:gap-4">
                      <button
                        onClick={() => saveForLater(item)}
                        className="flex items-center gap-1.5 text-[#C9C6D6] hover:text-pink-400 transition-colors text-sm min-h-[44px] md:min-h-0"
                      >
                        <Heart className="w-4 h-4" />
                        Save for later
                      </button>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex items-center gap-1.5 text-[#C9C6D6] hover:text-red-400 transition-colors text-sm min-h-[44px] md:min-h-0"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 space-y-4 sticky top-28 shadow-sps-card">
              <h2 className="text-lg font-bold text-[#C9C6D6]">Order Summary</h2>

              {amountToFreeShipping > 0 ? (
                <p className="text-[#C9C6D6] text-xs flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#C8FF1F]" />
                  Add <span className="text-[#C8FF1F] font-bold">{formatPrice(amountToFreeShipping)}</span> more for free shipping
                </p>
              ) : (
                <p className="text-[#C8FF1F] text-xs flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  You&apos;ve unlocked free shipping! 🎉
                </p>
              )}

              <div className="space-y-2 pt-2 border-t border-[rgba(201,198,214,0.14)]">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#C9C6D6]">Subtotal</span>
                  <span className="text-[#C9C6D6]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#C9C6D6]">Shipping</span>
                  <span className={shippingCost === 0 && (isShippingCalculated || subtotal >= FREE_SHIPPING_THRESHOLD) ? "text-[#C8FF1F]" : "text-[#C9C6D6]"}>
                    {shippingCost === 0 && (isShippingCalculated || subtotal >= FREE_SHIPPING_THRESHOLD) ? "Free" : (!isShippingCalculated ? "-" : formatPrice(shippingCost))}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[rgba(201,198,214,0.14)]">
                  <span className="text-[#C9C6D6] font-medium">Total</span>
                  <span className="text-[#C9C6D6] font-bold text-lg">
                    {formatPrice(subtotal + shippingCost)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="flex items-center justify-center gap-2 w-full bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3.5 rounded-full transition-colors hover:shadow-sps-glow min-h-[48px]"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products"
                className="flex items-center justify-center w-full text-[#C9C6D6] hover:text-[#C9C6D6] text-sm transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}