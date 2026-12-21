"use client";

import { loadBookGltf } from "@/lib/bookModel";

import { useEffect, useRef, useState, useCallback } from "react";
import type { BookOrigin, BookshopItem } from "@/components/shop/OpenBookModal";

interface BookArcHeroProps {
  books: BookshopItem[];
  onOpenBook: (book: BookshopItem, origin?: BookOrigin) => void;
}

// Centre book ends up about 320 x 455px on a 1900px-wide screen (the size you marked).
// 1 = the big size from two versions ago, 0.5 = half of that.
const HERO_SCALE = 0.69;

export default function BookArcHero({ books, onOpenBook }: BookArcHeroProps) {
  const [activeIndex, setActiveIndex] = useState(Math.floor((books.length - 1) / 2));
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const targetIndexRef = useRef(Math.floor((books.length - 1) / 2));
  const targetFloat = useRef(Math.floor((books.length - 1) / 2)); // the arc position the 3D scene eases toward
  const ctrlRef = useRef<{ originFor: (i: number) => BookOrigin } | null>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const onOpenRef = useRef(onOpenBook);
  onOpenRef.current = onOpenBook;

  const count = books.length;
  const activeBook = books[activeIndex] || books[0];

  const stepBook = useCallback(
    (delta: number) => {
      if (!count) return;
      const next = Math.min(count - 1, Math.max(0, Math.round(targetFloat.current) + delta));
      targetFloat.current = next;
      targetIndexRef.current = next;
      setActiveIndex(next);
    },
    [count]
  );

  const selectBook = useCallback((idx: number) => {
    targetFloat.current = idx;
    targetIndexRef.current = idx;
    setActiveIndex(idx);
  }, []);

  // The books arrive from the API after the first paint: start on the middle one whenever the set changes.
  const setKey = books.map((b) => b.id).join("|");
  useEffect(() => {
    if (!books.length) return;
    const mid = Math.floor((books.length - 1) / 2);
    targetFloat.current = mid;
    targetIndexRef.current = mid;
    setActiveIndex(mid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setKey]);

  // Background photo drifts slightly in the same direction as the cursor
  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    if (!section || !bg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const MAX = 18; // max drift in px
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2; // -1..1
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tx = Math.max(-1, Math.min(1, nx)) * MAX;
      ty = Math.max(-1, Math.min(1, ny)) * MAX;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      bg.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    rafId = requestAnimationFrame(tick);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Subtle floating dust motes in the warm sunlit shaft
  useEffect(() => {
    const dustCanvas = dustRef.current;
    if (!dustCanvas) return;
    const ctx = dustCanvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = dustCanvas.getBoundingClientRect();
      dustCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      dustCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00022,
      a: 0.14 + Math.random() * 0.25,
    }));

    const draw = () => {
      const w = dustCanvas.width;
      const h = dustCanvas.height;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.05) m.y = 1.05;
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 248, 241, ${m.a})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Three.js book arc: one canvas, camera matched to a CSS-style perspective (1100px),
  // one clone of /models/book.glb per book, cover art swapped per book.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || books.length === 0) return;

    let disposed = false;
    let rafId = 0;
    let cleanup: (() => void) | null = null;

    const init = async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import(
          "three/examples/jsm/loaders/GLTFLoader.js"
        );
        const { RoomEnvironment } = await import(
          "three/examples/jsm/environments/RoomEnvironment.js"
        );
        if (disposed) return;

        const N = books.length;
        const MR = 0.708; // model width / height
        const MT = 0.12 * 0.375; // book thickness / height: slimmed from the reference's 0.12
        const PERSP = 1100;
        const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
        const ease = (t: number) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const info = books.map((b, i) => {
          let h = i * 7;
          for (const ch of b.id) h = (h * 31 + ch.charCodeAt(0)) % 997;
          return { s: 0.93 + (h % 5) / 70 };
        });

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
        });
        renderer.setClearColor(0x000000, 0);
        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.6;
        const key = new THREE.DirectionalLight(0xfff3e2, 1.9);
        key.position.set(-600, 700, 900);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
        fill.position.set(700, 100, 500);
        scene.add(fill);
        const cam = new THREE.PerspectiveCamera();
        cam.position.z = PERSP;

        const groups = books.map(() => {
          const g = new THREE.Group();
          g.visible = false;
          scene.add(g);
          return g;
        });

        // The standard book wears a cover texture; a book with its own .glb (cover art baked in) keeps its real shape.
        type Prep = { scene: import("three").Object3D; ctr: import("three").Vector3; h: number; t: number; own: boolean };
        const prep = (sc: import("three").Object3D, own: boolean): Prep => {
          const bx = new THREE.Box3().setFromObject(sc);
          const sz = bx.getSize(new THREE.Vector3());
          const h = sz.y || 1;
          return { scene: sc, ctr: bx.getCenter(new THREE.Vector3()), h, t: sz.z || h * 0.05, own };
        };
        const baseP = prep((await loadBookGltf(new GLTFLoader())).scene, false);
        const customLoader = new GLTFLoader();
        const customP = new Map<string, Promise<Prep>>();
        const modelFor = (url?: string): Promise<Prep> => {
          if (!url) return Promise.resolve(baseP);
          let pr = customP.get(url);
          if (!pr) {
            pr = customLoader.loadAsync(url).then((g) => prep(g.scene, true)).catch(() => baseP);
            customP.set(url, pr);
          }
          return pr;
        };
        const preps = await Promise.all(books.map((b) => modelFor(b.model)));
        if (disposed) {
          renderer.dispose();
          return;
        }
        const hs = preps.map((P) => P.h);

        const texLoader = new THREE.TextureLoader();
        books.forEach((b, i) => {
          const P = preps[i];
          const m = P.scene.clone(true);
          m.position.sub(P.ctr);
          const inner = new THREE.Group();
          if (!P.own) inner.scale.z = (MT * P.h) / P.t; // stretch the raw model to 12% thickness
          inner.add(m);
          groups[i].add(inner);
          if (!P.own) m.traverse((o) => {
            const mesh = o as import("three").Mesh;
            if (!mesh.isMesh || Array.isArray(mesh.material)) return;
            if (mesh.material.name === "Cover_Print" && b.image) {
              const cm = (mesh.material as import("three").MeshPhysicalMaterial).clone();
              mesh.material = cm;
              texLoader.load(b.image, (t) => {
                if (disposed) return;
                t.colorSpace = THREE.SRGBColorSpace;
                t.flipY = false;
                t.anisotropy = 8;
                const img = t.image as HTMLImageElement;
                const k = Math.min(1, img.width / img.height / MR);
                t.repeat.set(k, 1);
                t.offset.set((1 - k) / 2, 0);
                t.needsUpdate = true;
                cm.map = t;
                cm.needsUpdate = true;
              });
            }
          });
          groups[i].visible = true;
        });
        setWebglReady(true);

        // layout state
        const hidden: boolean[] = books.map(() => false);
        let W = 0, Hh = 0, dpr = 0, BH = 300, R = 800;
        const fit = () => {
          // the canvas reaches past the stage (see .ah-canvas) so big books aren't clipped
          const w = canvas.clientWidth || stage.clientWidth || 800;
          const h = canvas.clientHeight || stage.clientHeight || 440;
          const d = Math.min(2, window.devicePixelRatio || 1);
          if (w === W && h === Hh && d === dpr) return;
          W = w; Hh = h; dpr = d;
          renderer.setPixelRatio(d);
          renderer.setSize(w, h, false);
          const narrow = window.innerWidth < 760;
          BH = Math.round(clamp(h / 1.2, 260, 640) * HERO_SCALE);
          R = Math.max(380, Math.min(w * (narrow ? 0.75 : 0.5), 1000));
          const n = 100, ox = w / 2, oy = h * 0.42;
          cam.projectionMatrix.makePerspective(
            (-ox * n) / PERSP, ((w - ox) * n) / PERSP,
            (oy * n) / PERSP, (-(h - oy) * n) / PERSP, n, 4000
          );
          cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        };
        fit();
        window.addEventListener("resize", fit);

        // where a book is on screen; hide() blanks the real 3D book while the reader's copy is up
        const corner = new THREE.Vector3();
        const bb = new THREE.Box3();
        const originFor = (i: number): BookOrigin => ({
          rect: () => {
            groups[i].updateMatrixWorld(true);
            bb.setFromObject(groups[i]);
            let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            for (let k = 0; k < 8; k++) {
              corner.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).project(cam);
              const sx = ((corner.x + 1) / 2) * W, sy = ((1 - corner.y) / 2) * Hh;
              x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
            }
            const c = canvas.getBoundingClientRect();
            return { left: c.left + x0, top: c.top + y0, width: x1 - x0, height: y1 - y0 };
          },
          hide: (h) => { hidden[i] = h; groups[i].visible = !h; },
        });
        ctrlRef.current = { originFor };
        cam.updateMatrixWorld();

        // pointer: drag to turn, click the centre book to open it, click a side book to bring it forward
        const ray = new THREE.Raycaster();
        const ndc = new THREE.Vector2();
        const pick = (e: PointerEvent) => {
          const r = canvas.getBoundingClientRect();
          ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(ndc, cam);
          const hit = ray.intersectObjects(groups, true)[0];
          if (!hit) return -1;
          let o: import("three").Object3D | null = hit.object;
          while (o && !groups.includes(o as import("three").Group)) o = o.parent;
          return o ? groups.indexOf(o as import("three").Group) : -1;
        };
        let drag: { x: number; y: number; c: number; on: boolean; id: number } | null = null;
        let dragged = false;
        const unit = () => BH * 0.15 * 1.6;
        const down = (e: PointerEvent) => {
          if (e.button) return;
          drag = { x: e.clientX, y: e.clientY, c: targetFloat.current, on: false, id: e.pointerId };
          dragged = false;
        };
        const move = (e: PointerEvent) => {
          if (drag && e.pointerId === drag.id) {
            const dx = e.clientX - drag.x;
            if (!drag.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) {
              drag.on = true;
              dragged = true;
              try { canvas.setPointerCapture(e.pointerId); } catch {}
            }
            if (drag.on) targetFloat.current = clamp(drag.c - dx / unit(), 0, N - 1);
          } else {
            const i = pick(e);
            canvas.style.cursor = i >= 0 ? "pointer" : "grab";
            // the terracotta "Open the book" disc sits over the centred book only
            const centre = i >= 0 && Math.abs(f - i) < 0.2;
            stage.classList.toggle("is-hover-centre", centre);
            if (centre && badgeRef.current) {
              const v = groups[i].position.clone().project(cam);
              badgeRef.current.style.left = `${((v.x + 1) / 2) * W}px`;
              badgeRef.current.style.top = `${canvas.offsetTop + ((1 - v.y) / 2) * Hh}px`;
            }
          }
        };
        const leave = () => stage.classList.remove("is-hover-centre");
        const up = (e: PointerEvent) => {
          if (!drag) return;
          const wasDrag = drag.on;
          drag = null;
          if (wasDrag) {
            targetFloat.current = Math.round(targetFloat.current);
            targetIndexRef.current = targetFloat.current;
            return;
          }
          if (dragged) return;
          const i = pick(e);
          if (i < 0) return;
          if (Math.round(f) === i && Math.abs(f - i) < 0.2) onOpenRef.current(books[i], originFor(i));
          else {
            targetFloat.current = i;
            targetIndexRef.current = i;
          }
        };
        canvas.addEventListener("pointerdown", down);
        canvas.addEventListener("pointermove", move);
        canvas.addEventListener("pointerup", up);
        canvas.addEventListener("pointercancel", () => { drag = null; });
        canvas.addEventListener("pointerleave", leave);

        // render only while the hero is on screen
        let visible = true;
        const io = new IntersectionObserver((es) => {
          visible = es[es.length - 1].isIntersecting;
        });
        io.observe(stage);

        let f = targetFloat.current;
        let last = performance.now();
        let shown = -1;
        const frame = (now: number) => {
          if (disposed) return;
          rafId = requestAnimationFrame(frame);
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (!visible) return;
          fit();
          const cur = targetFloat.current;
          f = reduced ? cur : f + (cur - f) * (1 - Math.exp(-dt * 6));
          if (Math.abs(cur - f) < 0.0005) f = cur;

          const turn = books.map((_, i) => ease(clamp(1 - Math.abs(i - f), 0, 1)));
          const gap = BH * 0.022;
          const width = books.map((_, i) => {
            const t = BH * info[i].s * MT;
            return t + gap + (BH * info[i].s * MR * 1.12 - t) * turn[i];
          });
          const centre: number[] = [];
          let x = 0;
          for (let i = 0; i < N; i++) { centre.push(x + width[i] / 2); x += width[i]; }
          const lo = clamp(Math.floor(f), 0, N - 1), hi = Math.min(N - 1, lo + 1);
          const mid = centre[lo] + (centre[hi] - centre[lo]) * (f - lo);
          books.forEach((_, i) => {
            const e = turn[i], u = centre[i] - mid;
            const th = clamp(u / R, -1.5, 1.5);
            const px = R * Math.sin(th);
            const pz = R * (Math.cos(th) - 1) - Math.abs(th) * BH * 0.9 + e * BH * 0.36;
            const rot = (1 - e) * 90 + ((th * 180) / Math.PI) * (1 - e * 0.85);
            const py = -e * BH * 0.02;
            const g = groups[i];
            g.position.set(px, Hh * 0.42 - (Hh / 2 + py), pz);
            g.rotation.y = (rot * Math.PI) / 180;
            g.scale.setScalar((BH * info[i].s) / hs[i]);
            g.visible = !hidden[i];
          });
          const ni = clamp(Math.round(f), 0, N - 1);
          if (ni !== shown) { shown = ni; setActiveIndex(ni); }
          renderer.render(scene, cam);
        };
        rafId = requestAnimationFrame(frame);

        cleanup = () => {
          window.removeEventListener("resize", fit);
          canvas.removeEventListener("pointerdown", down);
          canvas.removeEventListener("pointermove", move);
          canvas.removeEventListener("pointerup", up);
          canvas.removeEventListener("pointerleave", leave);
          ctrlRef.current = null;
          io.disconnect();
          pmrem.dispose();
          renderer.dispose();
        };
      } catch (err) {
        console.warn("3D book arc unavailable", err);
        setWebglReady(false);
        setWebglFailed(true);
      }
    };

    init();
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanup?.();
    };
  }, [books]);

  return (
    <section
      ref={sectionRef}
      className="ah wall"
      aria-label="Featured bookshop shelf"
    >
      <div className="ah-bg" aria-hidden="true">
        <div ref={bgRef} className="ah-bg-img" />
      </div>
      <div className="ah-shaft" aria-hidden="true" />
      <canvas ref={dustRef} className="ah-dust" aria-hidden="true" />

      {/* Top editorial heading */}
      <div className="ah-top">
        <div>
          <p className="eyebrow">Your Trusted Study Store · Pakistan</p>
          <h1 className="ah-h1">
            Everything you need for <em>better grades.</em>
          </h1>
        </div>

        <div className="ah-aside">
          <p className="cap">Quality You Can Study With</p>
          <p>
            Past papers, comprehensive subject notes, and carefully prepared
            revision booklets designed to make exam preparation easier, more
            organised, and effective.
          </p>
        </div>
      </div>

      {/* 3D Book Arc Stage */}
      <div
        ref={stageRef}
        className="ah-stage"
      >
        <canvas ref={canvasRef} className="ah-canvas" />
        <span ref={badgeRef} className="ah-open" aria-hidden="true">
          Open
          <br />
          the book
        </span>

        {/* Stand-in only if WebGL itself fails (nothing is drawn while the model loads) */}
        {webglFailed && !webglReady && activeBook && (
          <div
            className="w-44 h-64 rounded-r-lg flex flex-col justify-between p-5 relative z-10"
            style={{
              background: activeBook.spineColor,
              color: "var(--spine-ink)",
              boxShadow:
                "inset 10px 0 18px rgba(42,37,33,0.24), 16px 22px 38px -14px rgba(70,48,25,0.45)",
            }}
          >
            <span className="cap opacity-80">{activeBook.board}</span>
            <span className="serif text-xl leading-snug">
              {activeBook.title}
            </span>
            <span className="text-xs opacity-75">Smart Prep Station</span>
          </div>
        )}
      </div>

      {/* Bottom: arrows, active book caption, numbered timeline */}
      {activeBook && (
        <div className="ah-foot">
          <div className="ah-capline">
            <button type="button" onClick={() => stepBook(-1)} className="ah-ar" aria-label="Previous book on shelf" disabled={activeIndex === 0}>
              <svg width="30" height="12" viewBox="0 0 30 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M29 6H1M6 1L1 6l5 5" /></svg>
            </button>
            <div key={activeBook.id} className="ah-capin" aria-live="polite">
              <h2 className="ah-cap-t">{activeBook.title}</h2>
              <p className="ah-cap-a">{activeBook.subtitle}</p>
              <span className="ah-cap-rule" aria-hidden="true" />
              <p className="ah-cap-p">
                {activeBook.board} — Rs {activeBook.price.toLocaleString()}
              </p>
            </div>
            <button type="button" onClick={() => stepBook(1)} className="ah-ar" aria-label="Next book on shelf" disabled={activeIndex === count - 1}>
              <svg width="30" height="12" viewBox="0 0 30 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 6h28M24 1l5 5-5 5" /></svg>
            </button>
          </div>

          <div className="ah-tl2" role="tablist" aria-label="Shelf books" style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
            {books.map((b, idx) => {
              const major = count <= 6 || idx % 2 === 0;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Select ${b.title}`}
                  onClick={() => selectBook(idx)}
                  className={`ah-tk${major ? " is-major" : ""}`}
                >
                  {major && <span className="ah-tk-n">{String(idx + 1).padStart(2, "0")}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
