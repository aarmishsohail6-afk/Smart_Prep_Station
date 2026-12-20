"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { POLICIES, policyIndex, type Policy, type PolicySlug } from "@/lib/policies";
import {
  MODEL,
  computeLayout,
  createPolicyBookScene,
  type BookLayout,
  type PolicyBookScene,
} from "@/components/policy/policyBookScene";
import "@/components/policy/policy-book.css";

/**
 * One book per policy page (the footer links to each one, so there is no switching here).
 * The text is laid out in CSS columns: every column is one printed page, so a long policy is
 * never scrolled - it is turned, page by page, with the arrows (or ← → / swipe / the page edges).
 */

type Phase = "loading" | "closed" | "opening" | "open" | "closing";

interface PolicyBookProps {
  initialSlug: PolicySlug;
  /** Pre-formatted "Last updated" date (computed on the server). */
  updated: string;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Never let a stuck 3D step hide the text: give up after `ms` and carry on. */
const withTimeout = <T,>(p: Promise<T>, ms: number, label: string) =>
  Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out`)), ms)),
  ]);
const pad2 = (n: number) => String(n).padStart(2, "0");
const TURN_MS = 820;

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Geo {
  left: Rect;
  right: Rect;
  /** hardcover behind the pages (drawn in CSS once the 3D book hands over to the pages) */
  body: Rect;
  spineX: number;
  margin: number;
  fs: number;
  /** text column (= one printed page) size and the gap used to step between columns */
  cw: number;
  ch: number;
  gap: number;
  padT: number;
  padIn: number;
  padOut: number;
}

function pageGeometry(l: BookLayout): Geo {
  const so = l.openBH / MODEL.H;
  const spineX = l.W / 2 + l.openShiftPx;
  const width = (MODEL.PX1 - MODEL.PX0) * so;
  const height = (MODEL.PY1 - MODEL.PY0) * so;
  const top = l.H / 2 - (MODEL.PY1 - MODEL.CY) * so;
  // two pages meet exactly at the spine (no gap); a single page keeps the model's position
  const right = { left: l.single ? spineX + MODEL.PX0 * so : spineX, top, width, height };
  const left = { left: spineX - width, top, width, height };
  const margin = Math.max(7, width * 0.026);
  const bx = (l.single ? right.left : left.left) - margin;
  const body = {
    left: bx,
    top: top - margin,
    width: right.left + width + margin - bx,
    height: height + margin * 2 + 3,
  };
  // bigger type than before: scales with the page, never below 15px
  const fs = Math.max(15, Math.min(19.5, width / 22));
  const padT = fs * 2.3;
  const padB = fs * 2.7;
  const padIn = l.single ? fs * 1.7 : fs * 2.7;
  const padOut = l.single ? fs * 1.7 : fs * 2.1;
  const cw = Math.max(120, width - padIn - padOut);
  const ch = Math.max(120, height - padT - padB);
  return { left, right, body, spineX, margin, fs, cw, ch, gap: Math.round(fs * 2), padT, padIn, padOut };
}

/* ------------------------------------------------------------------ content */

function Flow({ p, updated }: { p: Policy; updated: string }) {
  const [before, after] = (() => {
    const at = p.title.lastIndexOf(p.titleAccent);
    return at < 0 ? [p.title, ""] : [p.title.slice(0, at), p.title.slice(at)];
  })();
  return (
    <>
      <header className="pb-title">
        <p className="pb-eyebrow">Smart Prep Station · Legal</p>
        <div className="pb-h1">
          {before}
          {after && <em>{after}</em>}
        </div>
        <p className="pb-meta">Last updated: {updated}</p>
      </header>
      {p.lead && (
        <aside className="pb-lead">
          <h2>{p.lead.title}</h2>
          {p.lead.body.map((t, k) => (
            <p key={k}>{t}</p>
          ))}
        </aside>
      )}
      {p.sections.map((s, k) => (
        <section className="pb-sec" key={k}>
          <h2>
            <span className="pb-num">{pad2(k + 1)}</span>
            {s.title}
          </h2>
          {s.body.map((t, j) => (
            <p key={j}>{t}</p>
          ))}
        </section>
      ))}
    </>
  );
}

interface FaceProps {
  g: Geo;
  p: Policy;
  updated: string;
  /** zero-based page of the text this face shows */
  page: number;
  total: number;
  side: "left" | "right";
  single?: boolean;
  /** absolute rectangle (static pages) - omitted for the faces of a turning leaf */
  rect?: Rect;
  className?: string;
}

function PageFace({ g, p, updated, page, total, side, single, rect, className = "" }: FaceProps) {
  const padL = single ? g.padOut : side === "left" ? g.padOut : g.padIn;
  const empty = page < 0 || page >= total;
  return (
    <div
      className={`pb-page pb-page-${side} ${rect ? "" : "pb-fill"} ${className}`}
      style={rect}
      aria-hidden="true"
    >
      <div className="pb-clip" style={{ left: padL, top: g.padT, width: g.cw, height: g.ch }}>
        {!empty && (
          <div
            className="pb-flow"
            style={{
              width: g.cw,
              height: g.ch,
              columnWidth: g.cw,
              columnGap: g.gap,
              transform: `translateX(${-page * (g.cw + g.gap)}px)`,
            }}
          >
            <Flow p={p} updated={updated} />
          </div>
        )}
      </div>
      {!empty && <div className="pb-folio">{page + 1}</div>}
    </div>
  );
}

function coverSpec(i: number) {
  const p = POLICIES[i];
  return { lines: p.coverLines, blurb: p.blurb, index: i, total: POLICIES.length };
}

/* ---------------------------------------------------------------- component */

export default function PolicyBook({ initialSlug, updated }: PolicyBookProps) {
  const index = policyIndex(initialSlug);
  const policy = POLICIES[index];

  const [phase, setPhase] = useState<Phase>("loading");
  const [layout, setLayout] = useState<BookLayout | null>(null);
  const [fallback, setFallback] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  /** Spread shown (two pages per spread; one page per spread on narrow screens). */
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState<{ from: number; to: number; dir: 1 | -1; go: boolean } | null>(null);
  const [enter, setEnter] = useState<1 | -1 | 0>(0);

  const stageRef = useRef<HTMLDivElement>(null);
  /** host element: every start-up gets its OWN <canvas> inside it (a shared canvas lost its WebGL context on remount) */
  const canvasRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PolicyBookScene | null>(null);
  const layoutRef = useRef<BookLayout | null>(null);
  const busyRef = useRef(true);
  const phaseRef = useRef<Phase>("loading");
  const spreadRef = useRef(0);
  const fallbackRef = useRef(false);

  layoutRef.current = layout;
  phaseRef.current = phase;
  spreadRef.current = spread;

  const single = layout?.single ?? false;
  const geo = useMemo(() => (layout ? pageGeometry(layout) : null), [layout]);
  const geoRef = useRef(geo);
  geoRef.current = geo;
  const perSpread = single ? 1 : 2;
  const lastSpread = Math.max(0, Math.ceil(pageCount / perSpread) - 1);

  /* ---- measure the stage ---- */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) setLayout(computeLayout(w, h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (layout) sceneRef.current?.setLayout(layout);
  }, [layout]);

  useEffect(() => {
    document.title = policy.documentTitle;
  }, [policy]);

  /* ---- how many printed pages does the text fill? ---- */
  useLayoutEffect(() => {
    if (!geo) return;
    let alive = true;
    const count = () => {
      const el = measureRef.current;
      if (!alive || !el) return;
      const n = Math.max(1, Math.round((el.scrollWidth + geo.gap) / (geo.cw + geo.gap)));
      setPageCount(n);
    };
    count();
    // re-count once the web fonts have loaded (they change the line breaks)
    document.fonts?.ready.then(count).catch(() => {});
    return () => {
      alive = false;
    };
  }, [geo, policy]);

  // keep the spread inside the book when the layout (one page / two pages) changes
  useEffect(() => {
    setSpread((s) => Math.min(s, lastSpread));
  }, [lastSpread]);

  /* ---- boot: build the scene, show the closed book, then open it ---- */
  const layoutReady = layout !== null;
  useEffect(() => {
    if (!layoutReady) return;
    let dead = false;
    let scene: PolicyBookScene | null = null;
    let canvas: HTMLCanvasElement | null = null;
    /* While the cover swings the text pages are already there: UNDER the 3D cover until it passes the
       vertical (so lifting the cover uncovers the right page), OVER it afterwards (so the left page lies
       on the inside of the cover). Same thing in reverse when closing. */
    const onCover = (c: number) => {
      const el = pagesRef.current;
      if (!el || fallbackRef.current || phaseRef.current === "open") return;
      el.dataset.cover = c.toFixed(2);
      el.style.transition = "none";
      el.style.zIndex = c > 0.5 ? "3" : "1";
      el.style.opacity = String(Math.max(0, Math.min(1, (c - 0.03) / 0.12)));
      // two-page layout: the right page is there from the start (it lies under the cover); the left page
      // only exists where the cover has already landed, so it is revealed following the cover's free edge
      const g = geoRef.current;
      if (g && !layoutRef.current?.single) {
        const sx = g.spineX;
        const x = c <= 0.5 ? sx : sx + (sx - g.body.left) * Math.cos(Math.PI * c);
        el.style.clipPath = `inset(-60px -60px -60px ${Math.max(0, x).toFixed(1)}px)`;
      }
    };
    const boot = async () => {
      const host = canvasRef.current;
      const stage = stageRef.current;
      const l = layoutRef.current;
      if (!host || !stage || !l) return;
      canvas = document.createElement("canvas");
      host.appendChild(canvas);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        scene = await withTimeout(createPolicyBookScene({ canvas, stage, layout: l, reduced, isCancelled: () => dead, onCover }), 25000, "3D scene");
        if (dead) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        try {
          await withTimeout(scene.setCover(coverSpec(index)), 8000, "cover");
        } catch (e) {
          console.warn("policy book cover", e);
        }
        if (dead) return;
        if (layoutRef.current) scene.setLayout(layoutRef.current);
        setPhase("closed");
        await wait(reduced ? 0 : 650);
        if (dead) return;
        setPhase("opening");
        try {
          await withTimeout(scene.open(), 9000, "open animation");
        } catch (e) {
          console.warn("policy book open animation", e);
        }
        if (dead) return;
        setPhase("open");
      } catch (err) {
        if (dead) return;
        console.warn("3D policy book unavailable, showing the pages directly", err);
        canvas?.remove();
        fallbackRef.current = true;
        setFallback(true);
        setPhase("open");
      } finally {
        if (!dead) busyRef.current = false;
      }
    };
    void boot();
    return () => {
      dead = true;
      sceneRef.current = null;
      scene?.dispose();
      canvas?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutReady]);

  /* ---- turning pages ---- */
  const commitTurn = useCallback((to: number, dir: 1 | -1) => {
    setSpread(to);
    setTurn(null);
    setEnter(dir);
    busyRef.current = false;
  }, []);

  const flip = useCallback(
    async (dir: 1 | -1) => {
      if (busyRef.current) return;
      const ph = phaseRef.current;
      const from = spreadRef.current;
      const scene = sceneRef.current;

      // closed book: forward opens it
      if (ph === "closed") {
        if (dir === 1 && scene) {
          busyRef.current = true;
          setPhase("opening");
          await scene.open();
          setPhase("open");
          busyRef.current = false;
        }
        return;
      }
      if (ph !== "open") return;

      // back from the first spread closes the book again
      if (dir === -1 && from === 0) {
        if (!scene || fallbackRef.current) return;
        busyRef.current = true;
        setPhase("closing");
        await scene.close();
        setPhase("closed");
        busyRef.current = false;
        return;
      }

      const to = from + dir;
      if (to < 0 || to > lastSpread) return;
      busyRef.current = true;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (single || reduced) {
        commitTurn(to, dir);
        return;
      }
      setTurn({ from, to, dir, go: false });
      await wait(30);
      setTurn((t) => (t ? { ...t, go: true } : t));
      await wait(TURN_MS + 40);
      commitTurn(to, dir);
    },
    [commitTurn, lastSpread, single]
  );

  /* ---- keyboard ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "ArrowRight") void flip(1);
      else if (e.key === "ArrowLeft") void flip(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip]);

  /* ---- swipe (touch / pen). The mouse uses the arrows or the page edges, so text stays selectable. ---- */
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    swipeRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    if (!s || s.id !== e.pointerId) return;
    swipeRef.current = null;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) void flip(dx < 0 ? 1 : -1);
  };

  /* ---- derived view state ---- */
  const showText = phase === "open";
  // once fully open, hand opacity / stacking back to the stylesheet
  useEffect(() => {
    // closing starts from the fully open book: keep the pages exactly as they are until the cover moves
    if (phase === "closing" && pagesRef.current) {
      pagesRef.current.style.transition = "none";
      pagesRef.current.style.opacity = "1";
      pagesRef.current.style.zIndex = "3";
      pagesRef.current.style.clipPath = "none";
    }
    if (phase === "open" && pagesRef.current) {
      pagesRef.current.style.opacity = "";
      pagesRef.current.style.zIndex = "";
      pagesRef.current.style.clipPath = "";
      pagesRef.current.style.transition = "";
    }
  }, [phase]);
  // the 3D book hands over to the (flat) pages once open; its page-edge stack must not show behind them
  const showCanvas = phase !== "loading" && phase !== "open" && !fallback;
  const atStart = spread === 0;
  const atEnd = spread >= lastSpread;
  const canPrev = phase === "open" && !turn && (!atStart || !fallback);
  const canNext = (phase === "open" && !turn && !atEnd) || phase === "closed";
  const prevLabel = atStart && phase === "open" ? "Close the book" : "Previous page";
  const nextLabel = phase === "closed" ? "Open the book" : "Next page";

  const label = (() => {
    if (phase === "closed") return "Cover";
    if (phase !== "open") return "\u00a0";
    if (single) return `Page ${spread + 1} of ${pageCount}`;
    const a = spread * 2 + 1;
    const b = Math.min(pageCount, a + 1);
    return a === b ? `Page ${a} of ${pageCount}` : `Pages ${a}–${b} of ${pageCount}`;
  })();

  return (
    <div className="pb-root" data-phase={phase} data-fallback={fallback ? "1" : "0"}>
      <div className="pb-shaft" aria-hidden="true" />

      <div
        ref={stageRef}
        className={`pb-stage${fallback ? " pb-is-fallback" : ""}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeRef.current = null)}
      >
        <div className={`pb-floor${showText ? " pb-is-open" : ""}`} aria-hidden="true" />
        <div ref={canvasRef} className={`pb-canvas${showCanvas ? " pb-is-on" : ""}`} aria-hidden="true" />

        {/* the whole policy for screen readers / search engines */}
        <div className="sr-only">
          <h1>{policy.title}</h1>
          <p>Last updated: {updated}</p>
          {policy.lead && (
            <>
              <h2>{policy.lead.title}</h2>
              {policy.lead.body.map((t, k) => (
                <p key={k}>{t}</p>
              ))}
            </>
          )}
          {policy.sections.map((s, k) => (
            <section key={k}>
              <h2>{s.title}</h2>
              {s.body.map((t, j) => (
                <p key={j}>{t}</p>
              ))}
            </section>
          ))}
        </div>

        {/* placeholder with the shape of the closed book until the 3D model is ready */}
        {phase === "loading" && !fallback && (
          <div className="pb-skel" role="status" aria-label="Loading the book">
            <div className="pb-skel-book">
              <div className="pb-skel-spine" />
              <div className="pb-skel-lines">
                <span style={{ width: "34%" }} />
                <span className="pb-is-title" style={{ width: "72%" }} />
                <span className="pb-is-title" style={{ width: "54%" }} />
                <span style={{ width: "62%", marginTop: "10%" }} />
                <span style={{ width: "48%" }} />
              </div>
              <div className="pb-skel-strap" style={{ top: "26%" }} />
              <div className="pb-skel-strap" style={{ top: "72%" }} />
            </div>
          </div>
        )}

        <button
          type="button"
          className="pb-arrow pb-arrow-side pb-arrow-prev"
          onClick={() => void flip(-1)}
          disabled={!canPrev}
          aria-label={prevLabel}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="pb-arrow pb-arrow-side pb-arrow-next"
          onClick={() => void flip(1)}
          disabled={!canNext}
          aria-label={nextLabel}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {geo && (
          <div
            ref={pagesRef}
            className={`pb-pages${showText ? " pb-is-open" : ""}`}
            style={{ ["--pb-fs" as string]: `${geo.fs}px` }}
          >
            {/* hardcover + page block behind the pages */}
            <div className="pb-body" style={geo.body} aria-hidden="true" />
            <div
              className="pb-block"
              style={{ left: geo.body.left + geo.margin * 0.8, top: geo.right.top + geo.right.height - 1, width: geo.body.width - geo.margin * 1.6 }}
              aria-hidden="true"
            />
            {/* hidden copy used to count the pages */}
            <div
              ref={measureRef}
              className="pb-measure"
              style={{ width: geo.cw, height: geo.ch, columnWidth: geo.cw, columnGap: geo.gap }}
              aria-hidden="true"
            >
              <Flow p={policy} updated={updated} />
            </div>

            {(() => {
              // while a leaf turns, the pages underneath already show the NEW page on the far side
              const sL = turn ? (turn.dir === 1 ? turn.from : turn.to) : spread;
              const sR = turn ? (turn.dir === 1 ? turn.to : turn.from) : spread;
              const baseL = sL * 2;
              const baseR = single ? spread : sR * 2 + 1;
              return (
                <>
                  {!single && (
                    <PageFace
                      key={`l-${baseL}`}
                      g={geo}
                      p={policy}
                      updated={updated}
                      page={baseL}
                      total={pageCount}
                      side="left"
                      rect={geo.left}
                    />
                  )}
                  <PageFace
                    key={`r-${baseR}`}
                    g={geo}
                    p={policy}
                    updated={updated}
                    page={baseR}
                    total={pageCount}
                    side="right"
                    single={single}
                    rect={geo.right}
                    className={single && enter ? (enter > 0 ? "pb-enter-fwd" : "pb-enter-back") : ""}
                  />
                </>
              );
            })()}

            {!single && (
              <div
                className="pb-crease"
                style={{ left: geo.spineX - 6, top: geo.right.top, height: geo.right.height }}
                aria-hidden="true"
              />
            )}

            {turn && !single && (
              <div
                className={`pb-leaf ${turn.dir === 1 ? "pb-is-fwd" : "pb-is-back"}${turn.go ? " pb-is-go" : ""}`}
                style={turn.dir === 1 ? geo.right : geo.left}
              >
                <div className="pb-leaf-face">
                  <PageFace
                    g={geo}
                    p={policy}
                    updated={updated}
                    page={turn.dir === 1 ? turn.from * 2 + 1 : turn.from * 2}
                    total={pageCount}
                    side={turn.dir === 1 ? "right" : "left"}
                  />
                </div>
                <div className="pb-leaf-face pb-leaf-reverse">
                  <PageFace
                    g={geo}
                    p={policy}
                    updated={updated}
                    page={turn.dir === 1 ? turn.to * 2 : turn.to * 2 + 1}
                    total={pageCount}
                    side={turn.dir === 1 ? "left" : "right"}
                  />
                </div>
              </div>
            )}

            {/* click the outer edge of a page to turn it */}
            {showText && !turn && (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pb-edge pb-edge-prev"
                  style={{
                    left: (single ? geo.right : geo.left).left,
                    top: geo.right.top,
                    width: geo.right.width * 0.12,
                    height: geo.right.height,
                  }}
                  onClick={() => void flip(-1)}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pb-edge pb-edge-next"
                  style={{
                    left: geo.right.left + geo.right.width * 0.88,
                    top: geo.right.top,
                    width: geo.right.width * 0.12,
                    height: geo.right.height,
                  }}
                  onClick={() => void flip(1)}
                />
              </>
            )}
          </div>
        )}
      </div>

      <nav className="pb-pager" aria-label="Turn the pages">
        <button
          type="button"
          className="pb-arrow pb-arrow-pager"
          onClick={() => void flip(-1)}
          disabled={!canPrev}
          aria-label={prevLabel}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <p className="pb-count" aria-live="polite">
          {label}
        </p>
        <button
          type="button"
          className="pb-arrow pb-arrow-pager"
          onClick={() => void flip(1)}
          disabled={!canNext}
          aria-label={nextLabel}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </nav>
    </div>
  );
}
