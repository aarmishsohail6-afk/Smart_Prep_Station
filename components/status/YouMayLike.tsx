"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import CatalogGrid, { type GridHandle } from "@/components/catalog/CatalogGrid";
import type { CardProduct } from "@/components/catalog/CatalogCard";
import { preloadProduct } from "@/lib/preloadProduct";
import "@/components/catalog/catalog.css";

/**
 * Big dashed arrow: leaves the buttons on the left, arcs over, loops once and points down at the section.
 * It is a loop-the-loop path drawn in its own coordinates, then turned so the head points down.
 */
const PATH =
  "M285 117 C262 150 235 180 195 193 C150 207 108 185 94 140 C88 120 100 98 125 92 C150 88 165 108 158 124 C150 142 122 140 108 125 C98 114 92 108 80 88 L62 56";
// same arrow, same shape: only the final straight stretch is longer, so on wide screens it can run down the left side to the "Scroll down!" label
const PATH_LONG =
  "M285 117 C262 150 235 180 195 193 C150 207 108 185 94 140 C88 120 100 98 125 92 C150 88 165 108 158 124 C150 142 122 140 108 125 C98 114 92 108 80 88 L-46 -136";
const TURN = "rotate(208 180 125)";

function Arrow({ long = false }: { long?: boolean }) {
  const id = long ? "st-arrow-mask-l" : "st-arrow-mask";
  const d = long ? PATH_LONG : PATH;
  const head = long ? "translate(-47 -140) rotate(-29)" : "translate(61 52) rotate(-29)";
  return (
    <svg viewBox="30 20 270 190" className={`st-arrow ${long ? "st-arrow-l" : "st-arrow-s"}`} aria-hidden="true" focusable="false">
      <defs>
        {/* a solid pen stroke that draws itself; the dashes only show where it has been */}
        <mask id={id} maskUnits="userSpaceOnUse" x="-100" y="-300" width="700" height="900">
          <g transform={TURN}>
            <path d={d} pathLength={1} className="st-draw" fill="none" stroke="#fff" strokeWidth="14" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <g transform={TURN}>
          <path d={d} fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="13 11" />
        </g>
      </g>
      <g transform={TURN}>
        <polygon className="st-head" points="0,-17 -13,13 13,13" fill="currentColor" transform={head} />
      </g>
    </svg>
  );
}

/**
 * "You may like": the same 3D-book cards, hover and add-to-bag animation as the Products page,
 * plus a dotted arrow under the buttons so people know this section exists below the fold.
 */
export default function YouMayLike({ products }: { products: CardProduct[] }) {
  const router = useRouter();
  const grid = useRef<GridHandle | null>(null);

  function scrollDown(e: React.MouseEvent) {
    e.preventDefault();
    document.getElementById("you-may-like")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <a href="#you-may-like" className="st-hint" onClick={scrollDown} aria-label="Scroll down to see products you may like">
        <span className="st-hint-t">Scroll down!</span>
        <Arrow />
        <Arrow long />
      </a>

      <section id="you-may-like" className="st-like">
        <h2>You may like</h2>
        <div className="cg-root">
          <div className="bk">
            <CatalogGrid
              products={products}
              handleRef={grid}
              // the same opening-book view as the Products page: load the cover first, then change page
              onOpen={async (p) => {
                await preloadProduct(p.slug);
                router.push(`/products?open=${encodeURIComponent(p.slug)}`);
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
