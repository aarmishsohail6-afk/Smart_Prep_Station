"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { Share2 } from "lucide-react";
import ShareModal from "@/components/shared/ShareModal";
import type { BookshopItem } from "@/components/shop/OpenBookModal";

interface Props {
  book: BookshopItem;
  index: number;
  /** the tile the shared 3D canvas draws this book over */
  picRef: Ref<HTMLDivElement>;
  /** CSS book, used only if WebGL / the model fails to load */
  fallback?: boolean;
  pbRef?: Ref<HTMLDivElement>;
  frontRef?: Ref<HTMLDivElement>;
  away: boolean;
  onHover: (on: boolean) => void;
  onPreview: () => void;
  onAdd: () => void;
}

export default function BookCard({ book, index, picRef, fallback, pbRef, frontRef, away, onHover, onPreview, onAdd }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cover = book.image
    ? { background: `${book.spineColor} url("${book.image}") center/cover` }
    : { background: book.spineColor };

  return (
    <article
      ref={rootRef}
      className={`pc ${away ? "is-away" : ""} ${inView ? "is-in" : ""}`}
      style={{ ["--k" as string]: index % 4 }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
    >
      <div ref={picRef} className="pc-pic" onClick={onPreview}>
        {fallback && (
          <div ref={pbRef} className="pb" aria-hidden="true">
            <div className="pb-face pb-back" style={{ background: book.spineColor }} />
            <div className="pb-face pb-spine" style={{ background: book.spineColor }}>
              <span>{book.title}</span>
            </div>
            <div className="pb-face pb-pages" />
            <div ref={frontRef} className="pb-face pb-front" style={cover}>
              {!book.image && (
                <div className="pb-cover-text">
                  <small>{book.pages}p</small>
                  <b>{book.title}</b>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="pc-meta">
        <h3 className="serif pc-title">
          {book.title}
        </h3>
        <p className="pc-sub">{book.subtitle}</p>
        <p className="pc-price">Rs {book.price.toLocaleString()}</p>
        <div className="pc-btns">
          <button type="button" className="pc-btn" onClick={onPreview}>
            View Details
          </button>
          <button type="button" className="pc-btn is-solid" onClick={onAdd} disabled={away}>
            {away ? "Added" : "Add"}
          </button>
          <button type="button" className="pc-btn pc-share" onClick={() => setShareOpen(true)} aria-label={`Share ${book.title}`} title="Share">
            <Share2 width={17} height={17} strokeWidth={1.6} />
          </button>
          <ShareModal
            isOpen={shareOpen}
            onClose={() => setShareOpen(false)}
            title={`${book.title} — Smart Prep Station`}
            text={`Check out ${book.title} on Smart Prep Station.`}
            url={typeof window !== "undefined" ? `${window.location.origin}/products${book.slug ? `?open=${encodeURIComponent(book.slug)}` : ""}` : undefined}
          />
        </div>
      </div>
    </article>
  );
}
