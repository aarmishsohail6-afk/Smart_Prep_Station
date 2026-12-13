"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, Loader2, ArrowRight } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";

interface DbWishlistItem {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    regularPrice: number;
    salePrice?: number;
    isActive: boolean;
    media: { url: string; alt?: string }[];
    variants: { stock: number }[];
  };
}

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const [dbItems, setDbItems] = useState<DbWishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { addItem } = useCartStore();
  const { items: localItems, removeItem: removeFromLocal } = useWishlistStore();

  useEffect(() => {
    if (status === "authenticated") {
      fetchWishlist();
    } else if (status === "unauthenticated") {
      setIsLoading(false);
    }
  }, [status]);

  async function fetchWishlist() {
    setIsLoading(true);
    const res = await fetch("/api/account/wishlist");
    const data = await res.json();
    if (data.success) setDbItems(data.data);
    setIsLoading(false);
  }

  async function removeItem(productId: string, wishlistId?: string) {
    if (session?.user) {
      if (wishlistId) setRemovingId(wishlistId);
      await fetch("/api/account/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      setDbItems((prev) => prev.filter((i) => i.productId !== productId));
      setRemovingId(null);
    } else {
      removeFromLocal(productId);
    }
  }

  function moveToCart(productId: string, name: string, unitPrice: number, image: string) {
    addItem({
      id: productId,
      productId,
      name,
      unitPrice,
      quantity: 1,
      image,
    });
    removeItem(productId);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#161A35]">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  // Use DB items if logged in, otherwise local items
  const displayItems = session?.user
    ? dbItems.map((i) => ({
        wishlistId: i.id,
        productId: i.productId,
        name: i.product.name,
        slug: i.product.slug,
        price: i.product.salePrice || i.product.regularPrice,
        regularPrice: i.product.regularPrice,
        salePrice: i.product.salePrice,
        image: i.product.media[0]?.url || "",
        outOfStock:
          i.product.variants.length > 0 &&
          i.product.variants.every((v) => v.stock === 0),
      }))
    : localItems.map((i) => ({
        wishlistId: i.id,
        productId: i.productId,
        name: i.name,
        slug: "",
        price: i.price,
        regularPrice: i.price,
        salePrice: undefined,
        image: i.image,
        outOfStock: false,
      }));

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-red-400/10 rounded-full flex items-center justify-center">
            <Heart className="w-5 h-5 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-[#C9C6D6]">
            My Wishlist ({displayItems.length})
          </h1>
        </div>

        {displayItems.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-[#9995AD] mx-auto mb-4" />
            <p className="text-[#C9C6D6] text-lg mb-2">
              Your wishlist is empty
            </p>
            <p className="text-[#9995AD] text-sm mb-6">
              Save products you love to buy them later
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-8 rounded-full text-sm transition-colors hover:shadow-sps-glow"
            >
              Browse Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayItems.map((item) => {
              const discount = item.salePrice
                ? calculateDiscount(item.regularPrice, item.salePrice)
                : 0;

              return (
                <div
                  key={item.productId}
                  className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl overflow-hidden group"
                >
                  <Link href={item.slug ? `/products/${item.slug}` : "#"}>
                    <div className="relative aspect-square overflow-hidden bg-[#101329]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="w-8 h-8 text-[#9995AD]" />
                        </div>
                      )}
                      {discount > 0 && (
                        <div className="absolute top-2 left-2 bg-[#C8FF1F] text-[#161A35] text-xs font-bold px-2 py-0.5 rounded-full">
                          -{discount}%
                        </div>
                      )}
                      {item.outOfStock && (
                        <div className="absolute inset-0 bg-[#161A35]/75 flex items-center justify-center">
                          <span className="text-white font-bold text-xs bg-[#161A35]/85 px-3 py-1 rounded-full">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="p-3">
                    <h3 className="text-[#C9C6D6] font-medium text-sm line-clamp-2 mb-2">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[#C9C6D6] font-bold text-sm">
                        {formatPrice(item.price)}
                      </span>
                      {item.salePrice && (
                        <span className="text-[#9995AD] text-xs line-through">
                          {formatPrice(item.regularPrice)}
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          moveToCart(item.productId, item.name, item.price, item.image)
                        }
                        disabled={item.outOfStock}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:bg-[#252B54] disabled:text-[#9995AD] text-[#161A35] font-bold py-2 rounded-lg text-xs transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Move to Cart
                      </button>
                      <button
                        onClick={() => removeItem(item.productId, item.wishlistId)}
                        disabled={removingId === item.wishlistId}
                        className="w-9 h-9 flex items-center justify-center text-[#C9C6D6] hover:text-red-400 hover:bg-[#101329] rounded-lg transition-colors"
                      >
                        {removingId === item.wishlistId ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}