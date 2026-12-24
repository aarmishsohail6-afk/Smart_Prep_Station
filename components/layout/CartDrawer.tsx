"use client";

import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Truck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useFreeShippingThreshold } from "@/lib/useFreeShippingThreshold";
import { qualifiesForFreeShipping } from "@/lib/free-shipping";
import { useCheckoutStore } from "@/store/checkout";

export default function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { items, removeItem, updateQuantity, total, totalPriceItems, setBuyNowItem } = useCartStore();
  const { deliveryFee, areaName } = useCheckoutStore();
  const freeThreshold = useFreeShippingThreshold();
  const pathname = usePathname();

  // the paper-style bag drawer handles /shop
  if (!isCartOpen || pathname === "/shop") return null;

  const subtotal = total();
  const isShippingCalculated = !!areaName;
  const isFreeByAmount = qualifiesForFreeShipping(subtotal, freeThreshold);
  const actualShippingCost = isFreeByAmount ? 0 : (isShippingCalculated ? deliveryFee : 0);
  
  const amountToFreeShipping = freeThreshold - subtotal;
  const shippingProgress = freeThreshold > 0 ? Math.min((subtotal / freeThreshold) * 100, 100) : 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#2a2521]/45 z-50 backdrop-blur-sm transition-opacity"
        onClick={() => { closeCart(); setBuyNowItem(null); }}
      />

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-[90vw] md:w-[400px] bg-[#f3ede3] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[rgba(42, 37, 33, 0.13)] bg-[#fbf8f1]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#9c4a2f]" />
            <h2 className="text-lg font-bold text-[#2a2521]">
              Your Cart
            </h2>
            <span className="bg-[#f3ede3] text-[#9c4a2f] text-xs font-bold px-2 py-0.5 rounded-full">
              {totalPriceItems()}
            </span>
          </div>
          <button
            onClick={closeCart}
            className="p-2 hover:bg-[#f3ede3] rounded-full transition-colors group"
          >
            <X className="w-5 h-5 text-[#2a2521] group-hover:text-[#2a2521]" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && freeThreshold > 0 && (
          <div className="bg-[#fbf8f1] p-4 border-b border-[rgba(42, 37, 33, 0.13)]">
            {amountToFreeShipping > 0 ? (
              <p className="text-sm text-[#2a2521] mb-2 font-medium">
                Add <span className="text-[#9c4a2f] font-bold">{formatPrice(amountToFreeShipping)}</span> more for{" "}
                <span className="text-[#9c4a2f] font-bold">Free Shipping</span>
              </p>
            ) : (
              <p className="text-sm text-[#9c4a2f] mb-2 font-medium">
                Free shipping unlocked on this order
              </p>
            )}
            <div className="h-1.5 bg-[#f3ede3] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#9c4a2f] to-[#7f3a23] transition-all duration-500 rounded-full"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-20 h-20 bg-[#fbf8f1] rounded-full flex items-center justify-center border border-[rgba(42, 37, 33, 0.13)]">
                <ShoppingBag className="w-10 h-10 text-[#7b7166]" />
              </div>
              <div>
                <p className="text-[#2a2521] font-bold text-lg mb-1">Your cart is empty</p>
                <p className="text-[#2a2521] text-sm max-w-[250px]">
                  Looks like you haven't added anything yet.
                </p>
              </div>
              <button
                onClick={closeCart}
                className="bg-[#9c4a2f] hover:bg-[#7f3a23] text-[#fbf8f1] font-bold py-2.5 px-6 rounded-full transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 bg-[#fbf8f1] p-3 rounded-2xl border border-[rgba(42, 37, 33, 0.13)]"
                >
                  {/* Image */}
                  <div className="w-20 h-20 bg-[#f3ede3] rounded-xl overflow-hidden shrink-0 relative">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingCart className="w-6 h-6 text-[#7b7166]" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        {/* On mobile: single line (truncate). On desktop: 2 lines (line-clamp-2). */}
                        <h3 className="text-sm font-medium text-[#2a2521] truncate md:whitespace-normal md:line-clamp-2 md:leading-tight">
                          {item.name}
                        </h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-[#7b7166] hover:text-red-400 p-1 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {item.variant && (
                        <p className="text-xs text-[#2a2521] mt-1">
                          {item.variant}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 bg-[#f3ede3] border border-[rgba(42, 37, 33, 0.13)] rounded-lg p-1">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, Math.max(1, item.quantity - 1))
                          }
                          className="w-6 h-6 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] rounded-md hover:bg-[#fbf8f1]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[#2a2521] text-xs font-medium w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-6 h-6 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] rounded-md hover:bg-[#fbf8f1]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[#9c4a2f] font-bold text-sm whitespace-nowrap">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 bg-[#fbf8f1] border-t border-[rgba(42, 37, 33, 0.13)] space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm md:text-base">
                <span className="text-[#2a2521] font-bold md:text-[#2a2521] md:font-normal">Subtotal</span>
                <span className="text-[#2a2521] font-bold md:font-medium text-lg md:text-base">
                  {formatPrice(subtotal)}
                </span>
              </div>
              
              {/* Shipping & Grand Total - hidden on mobile, flex on md+ */}
              <div className="hidden md:flex items-center justify-between text-sm">
                <span className="text-[#2a2521]">Shipping</span>
                <span
                  className={
                    isFreeByAmount
                      ? "text-[#9c4a2f] font-medium"
                      : "text-[#2a2521] font-medium"
                  }
                >
                  {isFreeByAmount ? "Free" : (isShippingCalculated ? formatPrice(actualShippingCost) : "-")}
                </span>
              </div>
              <div className="hidden md:flex items-center justify-between pt-2 border-t border-[rgba(42, 37, 33, 0.13)]">
                <span className="text-[#2a2521] font-medium">Grand Total</span>
                <span className="text-[#2a2521] font-bold text-lg">
                  {formatPrice(subtotal + actualShippingCost)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full flex items-center justify-center gap-2 bg-[#9c4a2f] hover:bg-[#7f3a23] text-[#fbf8f1] font-semibold py-3 rounded-lg transition-colors active:scale-[0.97]"
            >
              Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}