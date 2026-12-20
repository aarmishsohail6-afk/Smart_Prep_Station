"use client";

import type { Ref } from "react";
import { Check, Share2 } from "lucide-react";
import { coverOf } from "./modelViewer";
import "./catalog.css";

export interface CardProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  regularPrice: number;
  salePrice?: number | null;
  media: { url: string; alt?: string | null; type?: string }[];
  variants?: { stock: number }[];
  hasVariants?: boolean;
  isBundleDeal?: boolean;
  isFeatured?: boolean;
}

interface Props {
  product: CardProduct;
  index: number;
  /** the tile the shared 3D canvas draws this product's book over */
  picRef: Ref<HTMLButtonElement>;
  /** flat cover, used only if WebGL fails */
  fallback?: boolean;
  away: boolean;
  onHover: (on: boolean) => void;
  onOpen: () => void;
  onAdd: () => void;
  onShare: () => void;
}

/** Same card structure as the landing page's "Our Products": a tile (the 3D book is drawn over it) + text + buttons. */
export default function CatalogCard({ product, index, picRef, fallback, away, onHover, onOpen, onAdd, onShare }: Props) {
  const price = product.salePrice || product.regularPrice;
  const stock = product.variants?.reduce((n, v) => n + v.stock, 0) ?? 0;
  const soldOut = Boolean(product.variants && product.variants.length > 0 && stock === 0);
  const img = coverOf(product);

  return (
    <article
      className={"cg-card" + (away ? " is-away" : "")}
      style={{ ["--k" as string]: index % 4 }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
    >
      <button type="button" className="cg-art" ref={picRef} onClick={onOpen} aria-label={`Open ${product.name}`}>
        {fallback && (img ? <img src={img} alt="" loading="lazy" /> : <span className="cg-ph">{product.name.charAt(0)}</span>)}
        {product.isBundleDeal && <span className="cg-badge">Bundle</span>}
      </button>
      <h3 className="cg-t">{product.name}</h3>
      {product.shortDescription && <p className="cg-s">{product.shortDescription}</p>}
      <p className="cg-p">
        Rs {price.toLocaleString()}
        {product.salePrice ? <s>Rs {product.regularPrice.toLocaleString()}</s> : null}
      </p>
      <div className="cg-act">
        <button type="button" className="cg-pill ghost" onClick={onOpen}>View Details</button>
        <button type="button" className="cg-pill solid" onClick={onAdd} disabled={soldOut || away}>
          {soldOut ? "Sold out" : away ? <><Check className="w-4 h-4" /> Added</> : "Add"}
        </button>
        <button type="button" className="cg-share-ic" onClick={onShare} aria-label={`Share ${product.name}`} title="Share">
          <Share2 className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>
      </div>
    </article>
  );
}
