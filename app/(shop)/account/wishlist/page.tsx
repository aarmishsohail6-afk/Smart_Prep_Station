"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, Loader2, ArrowRight } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";

interface WishlistItem {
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
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { addItem } = useCartStore();
  const { removeItem: removeFromLocalWishlist } = useWishlistStore();

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function fetchWishlist() {
    setIsLoading(true);
    const res = await fetch("/api/account/wishlist");
    const data = await res.json();
    if (data.success) setItems(data.data);
    setIsLoading(false);
  }

  async function removeItem(productId: string, wishlistId: string) {
    setRemovingId(wishlistId);
    await fetch("/api/account/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    removeFromLocalWishlist(productId);
    setItems((prev) => prev.filter((i) => i.id !== wishlistId));
    setRemovingId(null);
  }

  function addToCart(item: WishlistItem) {
    const product = item.product;
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      unitPrice: product.salePrice || product.regularPrice,
      quantity: 1,
      image: product.media[0]?.url || "",
    });
  }

  if (isLoading) {
    return (
      <div className="acct-wish">
        {[0, 1, 2].map((i) => (
          <div key={i} className="acct-skel" style={{ height: 380 }} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="acct-card acct-empty">
        <div className="badge-ic"><Heart size={34} /></div>
        <h3>
          Your wishlist is <em>empty.</em>
        </h3>
        <p>Save the papers and notes you love, and come back to them whenever you’re ready.</p>
        <Link href="/products" className="btn-paper">
          Browse products <ArrowRight size={16} />
        </Link>
      </section>
    );
  }

  return (
    <div>
      <p className="acct-sub">
        {items.length} saved {items.length === 1 ? "item" : "items"}
      </p>
      <div className="acct-wish">
        {items.map((item, i) => {
          const product = item.product;
          const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
          const isOutOfStock = product.variants.length > 0 && totalStock === 0;
          const discount = product.salePrice
            ? calculateDiscount(product.regularPrice, product.salePrice)
            : 0;

          return (
            <article key={item.id} className="acct-prod acct-in" style={{ ["--d" as string]: Math.min(i, 8) }}>
              <Link href={`/products/${product.slug}`} className="pic">
                {product.media[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.media[0].url} alt={product.media[0].alt || product.name} />
                ) : (
                  <span className="ph"><ShoppingBag size={34} /></span>
                )}
                {discount > 0 && <span className="badge">-{discount}%</span>}
                {isOutOfStock && <span className="sold">Sold out</span>}
              </Link>

              <div className="body">
                <h3>
                  <Link href={`/products/${product.slug}`}>{product.name}</Link>
                </h3>
                <div className="price">
                  <b>{formatPrice(product.salePrice || product.regularPrice)}</b>
                  {product.salePrice && <s>{formatPrice(product.regularPrice)}</s>}
                </div>
                <div className="row">
                  <button
                    onClick={() => addToCart(item)}
                    disabled={isOutOfStock}
                    className="btn-paper sm"
                  >
                    <ShoppingBag size={15} />
                    {isOutOfStock ? "Sold out" : "Add to bag"}
                  </button>
                  <button
                    onClick={() => removeItem(product.id, item.id)}
                    disabled={removingId === item.id}
                    className="acct-iconbtn"
                    aria-label="Remove from wishlist"
                  >
                    {removingId === item.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
