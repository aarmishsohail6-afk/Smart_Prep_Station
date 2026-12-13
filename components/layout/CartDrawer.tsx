"use client";

import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Heart,
  Truck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, DEFAULT_SHIPPING_COST } from "@/lib/constants";
import { useCheckoutStore } from "@/store/checkout";

export default function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { items, removeItem, updateQuantity, total, totalPriceItems, setBuyNowItem } = useCartStore();
  const { addItem: addToWishlist } = useWishlistStore();
  const { deliveryFee, areaName } = useCheckoutStore();
  const pathname = usePathname();

  // the paper-style bag drawer handles /shop
  if (!isCartOpen || pathname === "/shop") return null;

  const subtotal = total();
  const isShippingCalculated = !!areaName;
  const actualShippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (isShippingCalculated ? deliveryFee : 0);
  
  const amountToFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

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

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#161A35]/85 z-50 backdrop-blur-sm transition-opacity"
        onClick={() => { closeCart(); setBuyNowItem(null); }}
      />

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-[90vw] md:w-[400px] bg-[#161A35] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[rgba(201,198,214,0.14)] bg-[#1D2244]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#C8FF1F]" />
            <h2 className="text-lg font-bold text-[#C9C6D6]">
              Your Cart
            </h2>
            <span className="bg-[#161A35] text-[#C8FF1F] text-xs font-bold px-2 py-0.5 rounded-full">
              {totalPriceItems()}
            </span>
          </div>
          <button
            onClick={closeCart}
            className="p-2 hover:bg-[#161A35] rounded-full transition-colors group"
          >
            <X className="w-5 h-5 text-[#C9C6D6] group-hover:text-[#C9C6D6]" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="bg-[#1D2244] p-4 border-b border-[rgba(201,198,214,0.14)]">
            {amountToFreeShipping > 0 ? (
              <p className="text-sm text-[#C9C6D6] mb-2 font-medium">
                Add <span className="text-[#C8FF1F] font-bold">{formatPrice(amountToFreeShipping)}</span> more for{" "}
                <span className="text-[#C8FF1F] font-bold">Free Shipping</span>
              </p>
            ) : (
              <p className="text-sm text-[#C8FF1F] mb-2 font-medium">
                Free shipping unlocked on this order
              </p>
            )}
            <div className="h-1.5 bg-[#161A35] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C8FF1F] to-[#B4EA10] transition-all duration-500 rounded-full"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-20 h-20 bg-[#1D2244] rounded-full flex items-center justify-center border border-[rgba(201,198,214,0.14)]">
                <ShoppingBag className="w-10 h-10 text-[#9995AD]" />
              </div>
              <div>
                <p className="text-[#C9C6D6] font-bold text-lg mb-1">Your cart is empty</p>
                <p className="text-[#C9C6D6] text-sm max-w-[250px]">
                  Looks like you haven't added anything yet.
                </p>
              </div>
              <button
                onClick={closeCart}
                className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2.5 px-6 rounded-full transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 bg-[#1D2244] p-3 rounded-2xl border border-[rgba(201,198,214,0.14)]"
                >
                  {/* Image */}
                  <div className="w-20 h-20 bg-[#161A35] rounded-xl overflow-hidden shrink-0 relative">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingCart className="w-6 h-6 text-[#9995AD]" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        {/* On mobile: single line (truncate). On desktop: 2 lines (line-clamp-2). */}
                        <h3 className="text-sm font-medium text-[#C9C6D6] truncate md:whitespace-normal md:line-clamp-2 md:leading-tight">
                          {item.name}
                        </h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-[#9995AD] hover:text-red-400 p-1 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {item.variant && (
                        <p className="text-xs text-[#C9C6D6] mt-1">
                          {item.variant}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg p-1">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, Math.max(1, item.quantity - 1))
                          }
                          className="w-6 h-6 flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] rounded-md hover:bg-[#1D2244]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[#C9C6D6] text-xs font-medium w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-6 h-6 flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] rounded-md hover:bg-[#1D2244]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[#C8FF1F] font-bold text-sm whitespace-nowrap">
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
          <div className="p-4 bg-[#1D2244] border-t border-[rgba(201,198,214,0.14)] space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm md:text-base">
                <span className="text-[#C9C6D6] font-bold md:text-[#C9C6D6] md:font-normal">Subtotal</span>
                <span className="text-[#C9C6D6] font-bold md:font-medium text-lg md:text-base">
                  {formatPrice(subtotal)}
                </span>
              </div>
              
              {/* Shipping & Grand Total - hidden on mobile, flex on md+ */}
              <div className="hidden md:flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Shipping</span>
                <span
                  className={
                    subtotal >= FREE_SHIPPING_THRESHOLD
                      ? "text-[#C8FF1F] font-medium"
                      : "text-[#C9C6D6] font-medium"
                  }
                >
                  {subtotal >= FREE_SHIPPING_THRESHOLD ? "Free" : (isShippingCalculated ? formatPrice(actualShippingCost) : "-")}
                </span>
              </div>
              <div className="hidden md:flex items-center justify-between pt-2 border-t border-[rgba(201,198,214,0.14)]">
                <span className="text-[#C9C6D6] font-medium">Grand Total</span>
                <span className="text-[#C9C6D6] font-bold text-lg">
                  {formatPrice(subtotal + actualShippingCost)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-semibold py-3 rounded-lg transition-colors active:scale-[0.97]"
            >
              Checkout <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/cart"
              onClick={closeCart}
              className="flex items-center justify-center w-full border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-2.5 rounded-lg transition-colors text-sm"
            >
              View Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}