"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  POLICIES,
  leftSectionCount,
  policyIndex,
  policyIndexByPath,
  type Policy,
  type PolicySection,
  type PolicySlug,
} from "@/lib/policies";
import {
  MODEL,
  computeLayout,
  createPolicyBookScene,
  type BookLayout,
  type PolicyBookScene,
} from "@/components/policy/policyBookScene";
import "@/components/policy/policy-book.css";

type Phase = "loading" | "opening" | "open" | "switching";

interface PolicyBookProps {
  initialSlug: PolicySlug;
  /** Pre-formatted "Last updated" date (computed on the server). */
  updated: string;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const pad2 = (n: number) => String(n).padStart(2, "0");

function coverSpec(i: number) {
  const p = POLICIES[i];
  return { lines: p.coverLines, blurb: p.blurb, index: i, total: POLICIES.length };
}

function pageGeometry(l: BookLayout) {
  const so = l.openBH / MODEL.H;
  const spineX = l.W / 2 + l.openShiftPx;
  const width = (MODEL.PX1 - MODEL.PX0) * so;
  const height = (MODEL.PY1 - MODEL.PY0) * so;
  const top = l.H / 2 - (MODEL.PY1 - MODEL.CY) * so;
  const right = { left: spineX + MODEL.PX0 * so, top, width, height };
  const left = { left: spineX - MODEL.PX0 * so - width, top, width, height };
  const fs = Math.max(12.5, Math.min(15.5, width / 29));
  return { left, right, fs };
}

function Section({ s, n, i }: { s: PolicySection; n: number; i: number }) {
  return (
    <section className="pb-sec" style={{ ["--i" as string]: i }}>
      <h2>
        <span className="pb-num">{pad2(n)}</span>
        {s.title}
      </h2>
      {s.body.map((p, k) => (
        <p key={k}>{p}</p>
      ))}
    </section>
  );
}

function TitleBlock({ p, updated, index }: { p: Policy; updated: string; index: number }) {
  const [before, after] = (() => {
    const at = p.title.lastIndexOf(p.titleAccent);
    return at < 0 ? [p.title, ""] : [p.title.slice(0, at), p.title.slice(at)];
  })();
  return (
    <header className="pb-title" style={{ ["--i" as string]: 0 }}>
      <p className="pb-eyebrow">
        SmartPrep Station · {pad2(index + 1)} / {pad2(POLICIES.length)}
      </p>
      <h1>
        {before}
        {after && <em>{after}</em>}
      </h1>
      <p className="pb-meta">Last updated: {updated}</p>
    </header>
  );
}

function Lead({ p }: { p: Policy }) {
  if (!p.lead) return null;
  return (
    <aside className="pb-lead" style={{ ["--i" as string]: 1 }}>
      <h2>{p.lead.title}</h2>
      {p.lead.body.map((t, k) => (
        <p key={k}>{t}</p>
      ))}
    </aside>
  );
}

export default function PolicyBook({ initialSlug, updated }: PolicyBookProps) {
  const start = policyIndex(initialSlug);
  const [index, setIndex] = useState(start);
  const [phase, setPhase] = useState<Phase>("loading");
  const [layout, setLayout] = useState<BookLayout | null>(null);
  const [fallback, setFallback] = useState(false);
  const [announce, setAnnounce] = useState("");

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PolicyBookScene | null>(null);
  const layoutRef = useRef<BookLayout | null>(null);
  const indexRef = useRef(start);
  const busyRef = useRef(true);
  const fallbackRef = useRef(false);
  const pendingRef = useRef<{ target: number; dir: 1 | -1; push: boolean } | null>(null);

  layoutRef.current = layout;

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

  /* ---- drifting dust in the light shaft (landing-page motif, warm) ---- */
  useEffect(() => {
    const cv = dustRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = cv.getBoundingClientRect();
      cv.width = Math.max(1, Math.floor(r.width * dpr));
      cv.height = Math.max(1, Math.floor(r.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);
    const motes = Array.from({ length: 32 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00022,
      a: 0.1 + Math.random() * 0.22,
    }));
    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const m of motes) {
        if (!reduce) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -0.05) m.y = 1.05;
          if (m.x < -0.05) m.x = 1.05;
          if (m.x > 1.05) m.x = -0.05;
        }
        ctx.beginPath();
        ctx.arc(m.x * cv.width, m.y * cv.height, m.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(156,110,70,${m.a})`;
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /* ---- switching between policies ---- */
  const commitUrl = useCallback((i: number, push: boolean) => {
    const p = POLICIES[i];
    document.title = p.documentTitle;
    if (push && window.location.pathname !== p.href) {
      window.history.pushState(null, "", p.href);
    }
  }, []);

  const goTo = useCallback(
    async (target: number, dir: 1 | -1, push = true) => {
      if (target === indexRef.current) return;
      if (busyRef.current) {
        pendingRef.current = { target, dir, push };
        return;
      }
      busyRef.current = true;
      setAnnounce(`${POLICIES[target].coverLines.join(" ")}, ${target + 1} of ${POLICIES.length}`);
      const scene = sceneRef.current;
      if (!scene || fallbackRef.current) {
        indexRef.current = target;
        setIndex(target);
        commitUrl(target, push);
        busyRef.current = false;
        return;
      }
      setPhase("switching");
      await scene.close();
      await scene.slideOut(dir);
      indexRef.current = target;
      setIndex(target);
      commitUrl(target, push);
      await scene.setCover(coverSpec(target));
      scene.resetLocks();
      await scene.slideIn(dir);
      await wait(260);
      setPhase("opening");
      await scene.open();
      setPhase("open");
      busyRef.current = false;
      const next = pendingRef.current;
      pendingRef.current = null;
      if (next) void goTo(next.target, next.dir, next.push);
    },
    [commitUrl]
  );

  const step = useCallback(
    (d: 1 | -1) => {
      const n = POLICIES.length;
      const base = pendingRef.current?.target ?? indexRef.current;
      void goTo((base + d + n) % n, d);
    },
    [goTo]
  );

  /* ---- boot: build the scene, slide the closed book in, unlock, open ---- */
  const layoutReady = layout !== null;
  useEffect(() => {
    if (!layoutReady) return;
    let dead = false;
    let scene: PolicyBookScene | null = null;
    const boot = async () => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      const l = layoutRef.current;
      if (!canvas || !stage || !l) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        scene = await createPolicyBookScene({ canvas, stage, layout: l, reduced });
        if (dead) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        await scene.setCover(coverSpec(indexRef.current));
        if (dead) return;
        if (layoutRef.current) scene.setLayout(layoutRef.current);
        setPhase("opening");
        await scene.slideIn(1);
        if (dead) return;
        await wait(450);
        if (dead) return;
        await scene.open();
        if (dead) return;
        setPhase("open");
      } catch (err) {
        console.warn("3D policy book unavailable, showing the pages directly", err);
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
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutReady]);

  /* ---- keyboard + browser back/forward ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const onPop = () => {
      const i = policyIndexByPath(window.location.pathname);
      if (i >= 0 && i !== indexRef.current) {
        void goTo(i, i > indexRef.current ? 1 : -1, false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
    };
  }, [step, goTo]);

  /* ---- swipe / drag (touch anywhere, mouse on the backdrop) ---- */
  const dragRef = useRef<{ id: number; x: number; y: number; active: boolean; dx: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== "open" || busyRef.current) return;
    if (e.pointerType === "mouse" && (e.button !== 0 || (e.target as HTMLElement).closest(".pb-page"))) return;
    dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false, dx: 0 };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (stage && e.pointerType === "mouse" && !dragRef.current) {
      const r = stage.getBoundingClientRect();
      sceneRef.current?.setPointer(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        ((e.clientY - r.top) / r.height) * 2 - 1
      );
    }
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        d.active = true;
        try {
          stage?.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      } else return;
    }
    d.dx = dx;
    const px = dx * 0.55;
    sceneRef.current?.setDrag(px);
    const pages = pagesRef.current;
    if (pages) {
      pages.style.transition = "none";
      pages.style.transform = `translateX(${px}px)`;
    }
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    if (!d.active) return;
    const pages = pagesRef.current;
    if (pages) {
      pages.style.transition = "transform .45s cubic-bezier(.22,1,.36,1), opacity .45s ease";
      pages.style.transform = "";
    }
    if (Math.abs(d.dx) > 70) step(d.dx < 0 ? 1 : -1);
    else void sceneRef.current?.springDrag();
  };
  const onPointerLeave = () => sceneRef.current?.setPointer(0, 0);

  const policy = POLICIES[index];
  const geo = useMemo(() => (layout ? pageGeometry(layout) : null), [layout]);
  const single = layout?.single ?? false;
  const split = useMemo(() => leftSectionCount(policy), [policy]);
  const showText = phase === "open";

  const rect = (r: { left: number; top: number; width: number; height: number }) => ({
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
  });

  return (
    <div className="pb-root">
      <div className="pb-shaft" aria-hidden="true" />
      <canvas ref={dustRef} className="pb-dust" aria-hidden="true" />

      <div className="pb-top">
        <p className="pb-eyebrow">SmartPrep Station · Legal</p>
        <p className="pb-count" aria-hidden="true">
          {pad2(index + 1)} / {pad2(POLICIES.length)}
        </p>
      </div>

      <div
        ref={stageRef}
        className={`pb-stage${fallback ? " is-fallback" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={onPointerLeave}
      >
        <div className={`pb-floor${showText ? " is-open" : ""}`} aria-hidden="true" />
        <canvas ref={canvasRef} className="pb-canvas" aria-hidden="true" />
        {phase === "loading" && (
          <div className="pb-loader" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}

        <button
          type="button"
          className="pb-arrow pb-arrow-side pb-arrow-prev"
          onClick={() => step(-1)}
          aria-label="Previous policy"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="pb-arrow pb-arrow-side pb-arrow-next"
          onClick={() => step(1)}
          aria-label="Next policy"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {geo && (
          <div
            ref={pagesRef}
            className={`pb-pages${showText ? " is-open" : ""}`}
            style={{ ["--pb-fs" as string]: `${geo.fs}px` }}
          >
            {!single && (
              <article
                className="pb-page pb-page-left"
                style={rect(geo.left)}
                aria-label={`${policy.title}, first page`}
              >
                <div className="pb-body">
                  <TitleBlock p={policy} updated={updated} index={index} />
                  <Lead p={policy} />
                  {policy.sections.slice(0, split).map((s, k) => (
                    <Section key={`${policy.slug}-${k}`} s={s} n={k + 1} i={k + 2} />
                  ))}
                </div>
                <footer className="pb-folio">— 1 —</footer>
              </article>
            )}
            <article
              className="pb-page pb-page-right"
              style={rect(geo.right)}
              aria-label={single ? policy.title : `${policy.title}, second page`}
            >
              <div className="pb-body">
                {single && (
                  <>
                    <TitleBlock p={policy} updated={updated} index={index} />
                    <Lead p={policy} />
                  </>
                )}
                {policy.sections.slice(single ? 0 : split).map((s, k) => {
                  const n = (single ? 0 : split) + k + 1;
                  return <Section key={`${policy.slug}-${n}`} s={s} n={n} i={k + 2} />;
                })}
              </div>
              {!single && <footer className="pb-folio">— 2 —</footer>}
            </article>
          </div>
        )}
      </div>

      <nav className="pb-pager" aria-label="Policies">
        <button type="button" className="pb-arrow pb-arrow-pager" onClick={() => step(-1)} aria-label="Previous policy">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="pb-tabs" role="tablist" aria-label="Choose a policy">
          {POLICIES.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${p.coverLines.join(" ")}`}
              className="pb-tab"
              onClick={() => void goTo(i, i > (pendingRef.current?.target ?? indexRef.current) ? 1 : -1)}
            >
              <span className="pb-tab-n">{pad2(i + 1)}</span>
              <span className="pb-tab-l">{p.tab}</span>
            </button>
          ))}
        </div>
        <button type="button" className="pb-arrow pb-arrow-pager" onClick={() => step(1)} aria-label="Next policy">
          <ChevronRight className="w-5 h-5" />
        </button>
      </nav>
      <p className="pb-hint">Swipe, use the arrows or press ← → to turn to the next policy</p>

      <div className="pb-ledge" aria-hidden="true" />
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
