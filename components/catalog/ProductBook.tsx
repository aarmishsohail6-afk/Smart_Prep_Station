"use client";

import ProductStars from "@/components/shop/ProductStars";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { X, ShoppingBag, Check, Star, Minus, Plus, Link2, Share2, ChevronDown } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart";
import { flyToBag } from "@/lib/flyToBag";
import ShareModal from "@/components/shared/ShareModal";
import BookSpin from "./BookSpin";
import { getPreloadedProduct } from "@/lib/preloadProduct";
import { coverOf, modelOf } from "./modelViewer";
import type { BookOrigin } from "@/components/shop/bookScene";
import "./catalog.css";
import { sortVariantGroups } from "@/lib/variant-sort";

type Opt = { id: string; value: string; colorHex?: string | null };
type Group = { id: string; name: string; options: Opt[] };
type Variant = { id: string; price?: number | null; image?: string | null; options: { id: string }[] };
type Media = { id: string; url: string; type: "IMAGE" | "VIDEO" | "MODEL_3D"; alt?: string | null };
interface Full {
  id: string;
  name: string;
  description?: string | null;
  shortDescription?: string | null;
  regularPrice: number;
  salePrice?: number | null;
  media: Media[];
  variantGroups: Group[];
  variants: Variant[];
  category?: { name: string } | null;
  avgRating?: number | null;
  reviewCount?: number;
}

/* Same choreography as the landing page's OpenBookModal (components/shop/OpenBookModal.tsx) */
const RETURN_MS = 2600; // after an add-to-bag flight the tile's book re-appears
const FLY = "transform 0.9s cubic-bezier(0.6, 0, 0.2, 1), opacity 0.9s cubic-bezier(0.6, 0, 0.2, 1)";

interface Props {
  slug: string;
  title: string;
  cover?: string;
  model?: string;
  /** the on-screen 3D book this one flew out of (it stays hidden while the reader is up) */
  origin?: BookOrigin | null;
  /** variant choices made before the book opens, e.g. { Subject: "Physics" } (group name -> option value) */
  preselect?: Record<string, string>;
  onClose: () => void;
}

function useDesktop() {
  const [d, setD] = useState(true);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 768px)");
    const f = () => setD(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return d;
}

export default function ProductBook({ slug, title, cover, model, origin, preselect, onClose }: Props) {
  const [p, setP] = useState<Full | null>(null);
  const [failed, setFailed] = useState(false);
  const [on, setOn] = useState(false); // backdrop + book mounted in view
  const [open, setOpen] = useState(false); // cover swung open
  const [shutting, setShutting] = useState(false); // closing: the normal page stays until the cover has shut
  const [sel, setSel] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [showSpin, setShowSpin] = useState(false); // the 3D book is only drawn while the pages are open
  const [ddOpen, setDdOpen] = useState<string | null>(null); // id of the variant dropdown that is open
  const [ddDir, setDdDir] = useState<"up" | "down">("up"); // which way the open dropdown unfolds
  const [ddMax, setDdMax] = useState(232); // px the open list may use before it scrolls
  const desk = useDesktop();
  const addItem = useCartStore((s) => s.addItem);

  // Registered, active affiliates get a button that copies their own link for this product
  const { data: session } = useSession();
  const [affCode, setAffCode] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  useEffect(() => {
    if (!session?.user) { setAffCode(null); return; }
    let live = true;
    fetch("/api/affiliate/me")
      .then((r) => r.json())
      .then((d) => { if (live && d.success && d.data?.status === "ACTIVE") setAffCode(d.data.affiliateCode); })
      .catch(() => {});
    return () => { live = false; };
  }, [session]);
  async function copyAffiliateLink() {
    if (!affCode) return;
    const link = `${window.location.origin}/products?open=${encodeURIComponent(slug)}&ref=${affCode}`;
    try {
      await navigator.clipboard.writeText(link);
      setLinkCopied(true);
      toast.success("Affiliate link copied");
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      toast.error("Couldn’t copy the link");
    }
  }

  const flyRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const closing = useRef(false);
  const openRef = useRef(false);
  openRef.current = open;
  const originRef = useRef<BookOrigin | null | undefined>(origin);
  originRef.current = origin;
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clearTimers = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };

  useEffect(() => {
    let live = true;
    const pre = getPreloadedProduct(slug);
    if (pre) { setP(pre.data as Full); return; }
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((d) => { if (!live) return; if (!d.success) return setFailed(true); setP(d.data as Full); })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [slug]);

  // Opened from a subject shelf: that subject is already chosen, every other variant is left to the customer.
  const preselectKey = preselect ? JSON.stringify(preselect) : "";
  useEffect(() => {
    if (!p || !preselect) return;
    const next: Record<string, string> = {};
    for (const g of p.variantGroups) {
      const want = preselect[g.name];
      const opt = want ? g.options.find((o) => o.value.toLowerCase() === want.toLowerCase()) : undefined;
      if (opt) next[g.id] = opt.id;
    }
    if (Object.keys(next).length) setSel((s) => ({ ...s, ...next }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, preselectKey]);

  // transform that puts the (closed, centred) book exactly over the tile's 3D book
  const flipTo = useCallback((): string | null => {
    const fly = flyRef.current;
    const cv = coverRef.current;
    const o = originRef.current;
    if (!fly || !cv || !o) return null;
    const prev = fly.style.transform;
    fly.style.transform = "none";
    const c = cv.getBoundingClientRect();
    fly.style.transform = prev;
    if (!c.width || !c.height) return null;
    const r = o.rect();
    if (!r.width || !r.height) return null;
    const s = Math.max(0.05, r.height / c.height);
    const dx = r.left + r.width / 2 - (c.left + c.width / 2);
    const dy = r.top + r.height / 2 - (c.top + c.height / 2);
    return `translate(${dx}px, ${dy}px) scale(${s})`;
  }, []);

  // ---- open: the tile's book hides, the reader book takes its place and flies to centre
  useLayoutEffect(() => {
    closing.current = false;
    const fly = flyRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    originRef.current?.hide(true);
    if (reduced || !fly) { setOn(true); setOpen(true); setShowSpin(true); return; }
    const from = flipTo();
    fly.style.transition = "none";
    fly.style.transform = from ?? "translateY(36px) scale(0.84)";
    fly.style.opacity = from ? "1" : "0";
    void fly.offsetWidth; // commit the start pose
    const r1 = requestAnimationFrame(() => {
      setOn(true);
      fly.style.transition = FLY;
      fly.style.transform = "none";
      fly.style.opacity = "1";
      later(() => setOpen(true), from ? 650 : 350);
      later(() => setShowSpin(true), (from ? 650 : 350) + 650);
    });
    return () => { cancelAnimationFrame(r1); clearTimers(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- close: cover shuts, then the book flies back into its empty slot, then it is un-hidden
  // Opened from search there is no tile to borrow from: take the model and cover from the loaded product.
  const bookModel = model ?? (p ? modelOf({ slug, media: p.media }) : undefined);
  const bookCover = cover ?? (p ? coverOf({ slug, media: p.media }) : undefined);
  const poster = (p?.media.find((m) => m.type === "IMAGE")?.url) || cover || "";
  const requestClose = useCallback(
    (bagLand?: () => void) => {
      if (closing.current) return;
      closing.current = true;
      clearTimers();
      const fly = flyRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const o = originRef.current;
      const wasOpen = openRef.current;
      const finish = () => {
        if (bagLand) window.setTimeout(() => o?.hide(false), RETURN_MS);
        else o?.hide(false);
        onClose();
      };
      if (reduced || !fly) { bagLand?.(); return finish(); }
      setShutting(true);
      setShowSpin(false);
      setOpen(false); // beat 1: cover swings shut (1.1s)
      later(
        () => {
          if (bagLand) {
            // beat 2 (bag): the closed cover leaves the reader and arcs to the bag icon
            const front = coverRef.current?.querySelector<HTMLElement>(".cb-front") ?? null;
            const rect = (front ?? coverRef.current)?.getBoundingClientRect();
            const snap = o?.snapshot?.() ?? null;
            if (rect && rect.width > 0 && snap && snap.rect.height > 0) {
              // same flyer as the direct add: the 3D model render, sized to the closed cover
              const h = rect.height, w = (h * snap.rect.width) / snap.rect.height;
              const from = new DOMRect(rect.left + rect.width / 2 - w / 2, rect.top, w, h);
              flyToBag({ from, image: snap.url, model: true, onLand: bagLand });
            } else if (rect && rect.width > 0) flyToBag({ from: rect, image: poster, onLand: bagLand });
            else bagLand();
            setOn(false);
            fly.style.transition = "opacity 0.2s ease";
            fly.style.opacity = "0";
            later(finish, 260);
            return;
          }
          // beat 2: land on the tile
          const to = flipTo();
          setOn(false);
          fly.style.transition = FLY;
          fly.style.transform = to ?? "translateY(36px) scale(0.84)";
          if (!to) fly.style.opacity = "0";
          later(finish, 880); // beat 3: un-hide the real book
        },
        bagLand ? (wasOpen ? 1120 : 150) : wasOpen ? 950 : 150
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onClose, flipTo, poster]
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && requestClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [requestClose]);
  useEffect(() => () => clearTimers(), []);

  // Opens a variant dropdown upwards (it floats over the page, so nothing below is pushed down).
  // It unfolds downwards instead when there is not enough room above it inside the page.
  function toggleDd(id: string, optionCount: number, btn: HTMLElement) {
    if (ddOpen === id) { setDdOpen(null); return; }
    const page = btn.closest(".cb-right")?.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const top = Math.max(page?.top ?? 0, 0);
    const bottom = Math.min(page?.bottom ?? window.innerHeight, window.innerHeight);
    const above = r.top - top - 12;
    const below = bottom - r.bottom - 12;
    const need = Math.min(232, optionCount * 40 + 12);
    const up = above >= need || (below < need && above > below);
    setDdDir(up ? "up" : "down");
    setDdMax(Math.max(120, Math.min(232, up ? above : below)));
    setDdOpen(id);
  }

  // An open variant dropdown closes on an outside click or Escape (Escape then does not also close the book).
  useEffect(() => {
    if (!ddOpen) return;
    const down = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest?.(".cb-dd")) setDdOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setDdOpen(null); } };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key, true); };
  }, [ddOpen]);

  /* ---------- variants: groups appear one after another and only when they apply ---------- */
  const groups = useMemo(() => sortVariantGroups(p?.variantGroups ?? []), [p]);
  const variants = useMemo(() => p?.variants ?? [], [p]);
  const optGroup = useMemo(() => {
    const m: Record<string, string> = {};
    groups.forEach((g) => g.options.forEach((o) => (m[o.id] = g.id)));
    return m;
  }, [groups]);
  const fits = (v: Variant, kept: Record<string, string>) => Object.values(kept).every((id) => v.options.some((o) => o.id === id));

  const state = useMemo(() => {
    const kept: Record<string, string> = {};
    const visible: Group[] = [];
    let pending: Group | null = null;
    for (const g of groups) {
      const cands = variants.filter((v) => fits(v, kept));
      if (!cands.some((v) => v.options.some((o) => optGroup[o.id] === g.id))) continue; // not applicable
      visible.push(g);
      const want = sel[g.id];
      if (want && cands.some((v) => v.options.some((o) => o.id === want))) kept[g.id] = want;
      else { pending = g; break; }
    }
    return { kept, visible, pending };
  }, [sel, groups, variants, optGroup]);

  const variant = useMemo(() => {
    if (!p) return null;
    if (groups.length === 0) return variants.length === 1 ? variants[0] : null;
    if (state.pending) return null;
    const n = Object.keys(state.kept).length;
    return variants.find((v) => v.options.length === n && fits(v, state.kept)) || null;
  }, [p, groups, variants, state]);

  const keptBefore = (g: Group) => {
    const k: Record<string, string> = {};
    for (const x of groups) { if (x.id === g.id) break; if (state.kept[x.id]) k[x.id] = state.kept[x.id]; }
    return k;
  };
  const optionOk = (g: Group, o: Opt) => {
    const k = keptBefore(g);
    return variants.some((v) => fits(v, k) && v.options.some((x) => x.id === o.id));
  };

  // Subject books have many choices per group, so they use dropdowns; bundles keep the pills.
  const dropdowns = /-subject$/.test(slug);
  const optionExists = (g: Group, o: Opt) => {
    const k = keptBefore(g);
    return variants.some((v) => fits(v, k) && v.options.some((x) => x.id === o.id));
  };

  const base = p ? p.salePrice || p.regularPrice : 0;
  const unit = variant?.price ?? base;
  const canAdd = Boolean(p) && !state.pending && (groups.length === 0 || Boolean(variant));

  function add() {
    if (!p || !canAdd || added || closing.current) return;
    const label = state.visible.map((g) => g.options.find((o) => o.id === state.kept[g.id])?.value).filter(Boolean).join(" / ");
    setAdded(true);
    // shut the book first, then the cover flies to the bag; the item lands (and the counter pops) on arrival
    requestClose(() =>
      addItem({
        id: variant?.id || p.id,
        productId: p.id,
        variantId: variant?.id,
        name: p.name,
        unitPrice: unit,
        quantity: qty,
        image: variant?.image || poster,
        variant: label || undefined,
      })
    );
  }

  /* ---------- pieces ---------- */
  const lines = (p?.description || p?.shortDescription || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const up = (d: number) => ({ ["--d" as string]: `${d}s` });

  const inside = (
    <ul className="cb-toc">
      {lines.map((l, i) => (
        <li key={i}><span className="cb-mono">{String(i + 1).padStart(2, "0")}</span>{l}</li>
      ))}
    </ul>
  );

  return (
    <div
      className={`cbr${on ? " is-on" : ""}${open ? " is-open" : ""}${shutting ? " is-closing" : ""}`}
      onClick={() => requestClose()}
      role="dialog"
      aria-modal="true"
      aria-label={p?.name || title}
    >
      {/* the close icon lives on the screen, outside the book */}
      <button type="button" className="cb-x" onClick={(e) => { e.stopPropagation(); requestClose(); }} aria-label="Close">
        <X className="w-4 h-4" />
      </button>

      <div ref={flyRef} className="cb-fly" onClick={(e) => e.stopPropagation()}>
        <div className="cb-book">
          {/* Right page: the reading page */}
          <div className="cb-right">
            {failed ? (
              <p className="cb-empty">This book couldn’t be opened. Try again.</p>
            ) : !p ? (
              <p className="cb-empty">Opening…</p>
            ) : (
              <>
                {!desk && showSpin && (
                  <div className="cb-spinbox on"><BookSpin model={bookModel} cover={bookCover} alt={p.name} /></div>
                )}
                <div className="cb-up" style={up(0.45)}>
                  {p.category?.name && <p className="cb-eyebrow">{p.category.name}</p>}
                  <h3 className="cb-title">{p.name}</h3>
                  <div className="cb-stars"><ProductStars id={p.id} /></div>
                  <ShareModal
                    isOpen={shareOpen}
                    onClose={() => setShareOpen(false)}
                    title={`${p.name} — Smart Prep Station`}
                    text={`Check out ${p.name} on Smart Prep Station.`}
                    url={typeof window !== "undefined" ? `${window.location.origin}/products?open=${encodeURIComponent(slug)}` : undefined}
                  />
                  {affCode && (
                    <button type="button" className="cb-share" onClick={copyAffiliateLink} aria-label="Copy your affiliate link for this product">
                      {linkCopied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                      {linkCopied ? "Link copied" : "Copy affiliate link"}
                    </button>
                  )}
                  <div className="cb-pricerow">
                    <p className="cb-price">
                      Rs {unit.toLocaleString()}
                      {!variant?.price && p.salePrice ? <s>Rs {p.regularPrice.toLocaleString()}</s> : null}
                    </p>
                    <button type="button" className="cb-share-ic" onClick={() => setShareOpen(true)} aria-label={`Share ${p.name}`} title="Share">
                      <Share2 className="w-[17px] h-[17px]" strokeWidth={1.6} />
                    </button>
                  </div>
                </div>

                <hr className="cb-divider cb-up" style={up(0.55)} />

                {/* shown only where the inside cover isn't (small screens) */}
                {lines.length > 0 && (
                  <div className="cb-toc-m cb-up" style={up(0.6)}>
                    <p className="cb-cap">What’s inside</p>
                    {inside}
                  </div>
                )}

                <div className={"cb-opts-wrap" + (ddOpen ? " dd-open" : "")}>
                  {state.visible.map((g, i) => (
                    <div key={g.id} className="cb-up" style={up(0.62 + i * 0.1)}>
                      <p className="cb-cap">{g.name}</p>
                      {dropdowns ? (
                        <div className="cb-dd">
                          <button
                            type="button"
                            className={"cb-dd-btn" + (state.kept[g.id] ? " has" : "")}
                            aria-haspopup="listbox"
                            aria-expanded={ddOpen === g.id}
                            onClick={(e) => toggleDd(g.id, g.options.filter((o) => optionExists(g, o)).length, e.currentTarget)}
                          >
                            <span>{g.options.find((o) => o.id === state.kept[g.id])?.value ?? `Select ${g.name}`}</span>
                            <ChevronDown aria-hidden="true" />
                          </button>
                          <div className={"cb-dd-menu " + ddDir + (ddOpen === g.id ? " open" : "")} style={{ "--dd-max": `${ddMax}px` } as React.CSSProperties}>
                            <div className="cb-dd-list" role="listbox" aria-label={g.name}>
                              {g.options.filter((o) => optionExists(g, o)).map((o) => (
                                <button
                                  key={o.id}
                                  type="button"
                                  role="option"
                                  aria-selected={state.kept[g.id] === o.id}
                                  className={"cb-dd-opt" + (state.kept[g.id] === o.id ? " on" : "")}
                                  disabled={!optionOk(g, o)}
                                  tabIndex={ddOpen === g.id ? 0 : -1}
                                  onClick={() => { setSel((x) => ({ ...x, [g.id]: o.id })); setDdOpen(null); }}
                                >
                                  {o.value}
                                  {state.kept[g.id] === o.id && <Check aria-hidden="true" />}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="cb-pills">
                          {g.options.map((o) => {
                            const ok = g.options.length && optionOk(g, o);
                            return (
                              <button
                                key={o.id}
                                type="button"
                                className={"cb-pill" + (state.kept[g.id] === o.id ? " is-active" : "")}
                                disabled={!ok}
                                onClick={() => setSel((s) => ({ ...s, [g.id]: o.id }))}
                              >
                                {o.colorHex && <span className="cb-dot" style={{ background: o.colorHex }} />}
                                {o.value}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="cb-buy cb-up" style={up(0.95)}>
                  <div className="cb-qty">
                    <button type="button" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="w-4 h-4" /></button>
                    <b>{qty}</b>
                    <button type="button" aria-label="Increase" onClick={() => setQty((q) => q + 1)}><Plus className="w-4 h-4" /></button>
                  </div>
                  <button type="button" className="cg-pill solid cb-add" onClick={add} disabled={!canAdd && !added}>
                    {added ? <><Check className="w-4 h-4" /> Added to bag</> : <><ShoppingBag className="w-4 h-4" /> Add to bag</>}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* The cover: hinged on the spine, swings open to reveal the endpaper */}
          <div ref={coverRef} className="cb-cover" aria-hidden="true">
            <div className="cb-front" style={cover ? { background: `#e9e4dc url(${cover}) center/cover no-repeat` } : undefined}>
              {!cover && <span className="cb-ph">{title.charAt(0)}</span>}
              <span className="cb-tape" />
            </div>
            <div className="cb-inside">
              <div className={"cb-spinbox" + (showSpin ? " on" : "")}>
                {desk && showSpin && p && <BookSpin model={bookModel} cover={bookCover} alt={p.name} />}
              </div>
              {lines.length > 0 && (
                <>
                  <div className="cb-lt-in">
                    <p className="cb-cap">What’s inside</p>
                    {inside}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
