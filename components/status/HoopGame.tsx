"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "./hoop-game.css";

/* ───────────── scene (SVG units) ───────────── */
const W = 760;
const VB_Y = 64; // the top of the picture is cropped; a high shot can still fly above it
const FLOOR = 380;
const VB_H = FLOOR + 18 - VB_Y;
const R = 24; // ball radius
const SX = 160; // the "0" slot in 404 (ball home)
const SY = 272;

/* hoop, in its own local units: rim centre is (0,0), rim spans -40..40 */
const HALF = 40;
const BASE = { cx: 385, cy: 244, s: 1 };
type Hoop = { cx: number; cy: number; s: number };

/* ───────────── feel ───────────── */
const G = 1500; // gravity, px/s²
const POWER = 11.5; // launch speed per px of pull
const MAX_PULL = 90;
const MIN_PULL = 14;
const DOTS = 14;
const DOT_STEP = 0.058;

/* ───────────── levels ─────────────
 * Every level changes the hoop in one way. The order is shuffled once per visit, and once every change has
 * been made they are undone in reverse, so after a long run the hoop comes back to where it started
 * and the whole thing loops.
 */
type Kind = "far" | "high" | "small";
const COUNTS: Record<Kind, number> = { far: 4, high: 3, small: 3 };
const INC: Record<Kind, number> = { far: 24, high: 16, small: 0.04 };
const UP: Record<Kind, string> = { far: "farther", high: "higher", small: "smaller" };
const DOWN: Record<Kind, string> = { far: "closer", high: "lower", small: "bigger" };

function makeSteps(): Kind[] {
  const a: Kind[] = [];
  (Object.keys(COUNTS) as Kind[]).forEach((k) => {
    for (let i = 0; i < COUNTS[k]; i++) a.push(k);
  });
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** how many of the changes are applied at this level (up, then back down) */
function applied(level: number, n: number) {
  const period = n * 2;
  const idx = (level - 1) % period;
  return idx <= n ? idx : period - idx;
}

function hoopFor(steps: Kind[], level: number): Hoop {
  const h = { ...BASE };
  const m = applied(level, steps.length);
  for (let i = 0; i < m; i++) {
    const k = steps[i];
    if (k === "far") h.cx += INC.far;
    else if (k === "high") h.cy -= INC.high;
    else h.s -= INC.small;
  }
  return h;
}

function noteFor(steps: Kind[], from: number, to: number) {
  const a = applied(from, steps.length);
  const b = applied(to, steps.length);
  if (a === b) return "";
  return b > a ? UP[steps[a]] : DOWN[steps[b]];
}

type Mode = "idle" | "drag" | "flight" | "return";
type Sim = {
  mode: Mode;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  scored: boolean;
  rest: number;
  t: number;
  from: { x: number; y: number; rot: number };
  rt: number; // return progress seconds
  rd: number; // return duration
  arc: number;
  off: { x: number; y: number };
  hoop: Hoop; // where the hoop is right now
  hFrom: Hoop;
  hTo: Hoop;
  ht: number; // hoop move progress 0..1
  dirty: boolean;
};

/* the net, in the hoop's local units */
const NET = (() => {
  const topY = 3;
  const botY = 50;
  const TL = -HALF + 3;
  const TR = HALF - 3;
  const BL = -HALF + 19;
  const BR = HALF - 19;
  const N = 6;
  let d = `M${TL} ${topY} L${BL} ${botY} Q0 ${botY + 5} ${BR} ${botY} L${TR} ${topY}`;
  for (let i = 0; i < N; i++) {
    const t0 = TL + ((TR - TL) * i) / N;
    const t1 = TL + ((TR - TL) * (i + 1)) / N;
    const b0 = BL + ((BR - BL) * i) / N;
    const b1 = BL + ((BR - BL) * (i + 1)) / N;
    d += ` M${t0} ${topY} L${b1} ${botY} M${t1} ${topY} L${b0} ${botY}`;
  }
  for (let j = 1; j <= 3; j++) {
    const k = j / 4;
    const y = topY + (botY - topY) * k;
    const xl = TL + (BL - TL) * k;
    const xr = TR + (BR - TR) * k;
    d += ` M${xl} ${y} Q0 ${y + 4} ${xr} ${y}`;
  }
  return d;
})();

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* a circle bouncing off a fixed point */
function hitCircle(s: Sim, cx: number, cy: number, cr: number, e: number) {
  const dx = s.x - cx;
  const dy = s.y - cy;
  const d = Math.hypot(dx, dy);
  const min = R + cr;
  if (d >= min || d === 0) return;
  const nx = dx / d;
  const ny = dy / d;
  s.x = cx + nx * min;
  s.y = cy + ny * min;
  const vn = s.vx * nx + s.vy * ny;
  if (vn < 0) {
    s.vx -= (1 + e) * vn * nx;
    s.vy -= (1 + e) * vn * ny;
  }
}

/* a circle bouncing off the backboard (rectangle) */
function hitBoard(s: Sim, e: number) {
  const { cx, cy, s: k } = s.hoop;
  const bx = cx + 42 * k;
  const by = cy - 68 * k;
  const bw = 8 * k;
  const bh = 100 * k;
  const px = Math.max(bx, Math.min(s.x, bx + bw));
  const py = Math.max(by, Math.min(s.y, by + bh));
  const dx = s.x - px;
  const dy = s.y - py;
  const d = Math.hypot(dx, dy);
  if (d >= R) return;
  let nx: number;
  let ny: number;
  if (d === 0) {
    nx = -1;
    ny = 0;
  } else {
    nx = dx / d;
    ny = dy / d;
  }
  s.x = px + nx * R;
  s.y = py + ny * R;
  const vn = s.vx * nx + s.vy * ny;
  if (vn < 0) {
    s.vx -= (1 + e) * vn * nx;
    s.vy -= (1 + e) * vn * ny;
  }
}

export default function HoopGame() {
  const [score, setScore] = useState(0);
  const [swing, setSwing] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [plus, setPlus] = useState<number[]>([]);
  const [note, setNote] = useState<{ id: number; text: string } | null>(null);
  const level = 1 + Math.floor(score / 3);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const hitRef = useRef<SVGCircleElement | null>(null);
  const ballRef = useRef<SVGGElement | null>(null);
  const slotRef = useRef<SVGGElement | null>(null);
  const tetherRef = useRef<SVGLineElement | null>(null);
  const dotsRef = useRef<(SVGCircleElement | null)[]>([]);
  const hoopRef = useRef<SVGGElement | null>(null);
  const frontRef = useRef<SVGGElement | null>(null);
  const poleRef = useRef<SVGRectElement | null>(null);
  const baseRef = useRef<SVGRectElement | null>(null);
  const plusId = useRef(0);
  const levelRef = useRef(1);
  levelRef.current = level;

  const sim = useRef<Sim>({
    mode: "idle",
    x: SX,
    y: SY,
    vx: 0,
    vy: 0,
    rot: 0,
    scored: false,
    rest: 0,
    t: 0,
    from: { x: SX, y: SY, rot: 0 },
    rt: 0,
    rd: 1,
    arc: 120,
    off: { x: 0, y: 0 },
    hoop: { ...BASE },
    hFrom: { ...BASE },
    hTo: { ...BASE },
    ht: 1,
    dirty: true,
  });

  /* the reset button reaches the loop through this */
  const resetRef = useRef<() => void>(() => {});

  useEffect(() => {
    const s = sim.current;
    const svg = svgRef.current!;
    const hit = hitRef.current!;
    let raf = 0;
    let last = performance.now();
    let dragging = false;
    let steps: Kind[] | null = null; // shuffled on the first level change, so nothing random runs while rendering
    let shownLevel = 1; // the level the hoop is currently set for
    let noteTimer = 0;

    const toLocal = (cx: number, cy: number) => {
      const r = svg.getBoundingClientRect();
      return { x: ((cx - r.left) * W) / r.width, y: VB_Y + ((cy - r.top) * VB_H) / r.height };
    };

    /* move the hoop to where this level wants it (called while the ball is at rest) */
    const applyLevel = (lv: number) => {
      if (lv === shownLevel) return;
      if (!steps) steps = makeSteps();
      const text = noteFor(steps, shownLevel, lv);
      shownLevel = lv;
      s.hFrom = { ...s.hoop };
      s.hTo = hoopFor(steps, lv);
      s.ht = 0;
      s.dirty = true;
      if (lv > 1 || text) {
        window.clearTimeout(noteTimer);
        const id = Date.now();
        setNote({ id, text: text ? `Level ${lv} · hoop ${text}` : `Level ${lv}` });
        noteTimer = window.setTimeout(() => setNote(null), 2200);
      }
    };

    const startReturn = () => {
      s.mode = "return";
      s.from = { x: s.x, y: s.y, rot: ((((s.rot + 180) % 360) + 360) % 360) - 180 };
      const dist = Math.hypot(SX - s.x, SY - s.y);
      s.rt = 0;
      s.rd = 0.95 + dist * 0.0005;
      s.arc = 110 + dist * 0.18;
      s.vx = s.vy = 0;
    };

    const settle = () => {
      s.mode = "idle";
      s.x = SX;
      s.y = SY;
      s.rot = 0;
      s.dirty = true;
      setPulse((p) => p + 1);
      applyLevel(levelRef.current);
    };

    /* ───── drag (slingshot) ───── */
    const onMove = (e: PointerEvent) => {
      if (s.mode !== "drag") return;
      const p = toLocal(e.clientX, e.clientY);
      let bx = p.x + s.off.x;
      let by = p.y + s.off.y;
      let dx = bx - SX;
      let dy = by - SY;
      const d = Math.hypot(dx, dy);
      if (d > MAX_PULL) {
        dx = (dx / d) * MAX_PULL;
        dy = (dy / d) * MAX_PULL;
      }
      bx = SX + dx;
      by = SY + dy;
      s.x = Math.max(R, bx);
      s.y = Math.min(FLOOR - R, by);
      s.dirty = true;
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dragging = false;
      svg.classList.remove("drag");
      if (s.mode !== "drag") return;
      const dx = SX - s.x;
      const dy = SY - s.y;
      if (Math.hypot(dx, dy) < MIN_PULL) {
        s.mode = "idle";
        s.x = SX;
        s.y = SY;
        s.dirty = true;
        return;
      }
      s.vx = dx * POWER;
      s.vy = dy * POWER;
      s.mode = "flight";
      s.scored = false;
      s.rest = 0;
      s.t = 0;
      s.dirty = true;
    };

    const onDown = (e: PointerEvent) => {
      if (s.mode !== "idle" || dragging) return;
      e.preventDefault();
      const p = toLocal(e.clientX, e.clientY);
      s.off = { x: SX - p.x, y: SY - p.y };
      s.mode = "drag";
      dragging = true;
      svg.classList.add("drag");
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };

    /* a finger on the ball must not scroll the page; anywhere else it still can */
    const stopScroll = (e: TouchEvent) => e.preventDefault();
    hit.addEventListener("pointerdown", onDown);
    hit.addEventListener("touchstart", stopScroll, { passive: false });

    /* ───── physics ───── */
    const flight = (dt: number) => {
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        const { cx, cy, s: k } = s.hoop;
        const rimL = cx - HALF * k;
        const rimR = cx + HALF * k;
        const py = s.y;
        s.vy += G * h;

        /* the net slows a falling ball and guides it to the middle */
        if (s.scored && s.vy > 0 && s.y > cy && s.y < cy + 52 * k && s.x > rimL && s.x < rimR) {
          s.vx += (cx - s.x) * 10 * h;
          s.vx *= Math.exp(-3 * h);
          s.vy *= Math.exp(-1.4 * h);
        }

        s.x += s.vx * h;
        s.y += s.vy * h;
        s.rot += (s.vx / R) * h * 57.3;

        if (s.x < R) {
          s.x = R;
          s.vx = Math.abs(s.vx) * 0.6;
        } else if (s.x > W - R) {
          s.x = W - R;
          s.vx = -Math.abs(s.vx) * 0.6;
        }

        hitCircle(s, rimL, cy, 3.5, 0.55);
        hitCircle(s, rimR, cy, 3.5, 0.55);
        hitBoard(s, 0.55);

        if (!s.scored && s.vy > 0 && py < cy && s.y >= cy && s.x > rimL + 5 && s.x < rimR - 5) {
          s.scored = true;
          setScore((v) => v + 1);
          setSwing((v) => v + 1);
          const id = ++plusId.current;
          setPlus((l) => [...l, id]);
          window.setTimeout(() => setPlus((l) => l.filter((q) => q !== id)), 1000);
        }

        if (s.y + R >= FLOOR) {
          s.y = FLOOR - R;
          if (s.vy > 90) {
            s.vy = -s.vy * 0.55;
            s.vx *= 0.88;
          } else {
            s.vy = 0;
          }
        }
        if (s.y + R >= FLOOR - 0.5 && s.vy === 0) {
          s.vx *= Math.exp(-2.6 * h);
          s.rest = Math.abs(s.vx) < 14 ? s.rest + h : 0;
        } else {
          s.rest = 0;
        }
      }
      s.t += dt;
      if (s.rest > 0.4 || s.t > 6) startReturn();
    };

    const draw = () => {
      const ball = ballRef.current;
      if (ball) ball.setAttribute("transform", `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.rot.toFixed(1)})`);
      slotRef.current?.classList.toggle("away", s.mode !== "idle");

      const { cx, cy, s: k } = s.hoop;
      const tf = `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${k.toFixed(3)})`;
      hoopRef.current?.setAttribute("transform", tf);
      frontRef.current?.setAttribute("transform", tf);
      const pole = poleRef.current;
      if (pole) {
        const top = cy - 50 * k;
        pole.setAttribute("x", (cx + 62 * k - 2.5).toFixed(2));
        pole.setAttribute("y", top.toFixed(2));
        pole.setAttribute("height", (FLOOR - top).toFixed(2));
      }
      baseRef.current?.setAttribute("x", (cx + 62 * k - 12.5).toFixed(2));

      const tether = tetherRef.current;
      const dots = dotsRef.current;
      if (s.mode === "drag") {
        if (tether) {
          tether.setAttribute("x2", s.x.toFixed(1));
          tether.setAttribute("y2", s.y.toFixed(1));
          tether.style.opacity = "1";
        }
        const vx = (SX - s.x) * POWER;
        const vy = (SY - s.y) * POWER;
        for (let j = 0; j < DOTS; j++) {
          const t = (j + 1) * DOT_STEP;
          const x = s.x + vx * t;
          const y = s.y + vy * t + 0.5 * G * t * t;
          const el = dots[j];
          if (!el) continue;
          if (y > FLOOR - 4 || Math.hypot(SX - s.x, SY - s.y) < MIN_PULL) {
            el.style.opacity = "0";
          } else {
            el.setAttribute("cx", x.toFixed(1));
            el.setAttribute("cy", y.toFixed(1));
            el.style.opacity = String(Math.max(0.25, 1 - j * 0.055));
          }
        }
      } else {
        if (tether) tether.style.opacity = "0";
        for (const el of dots) if (el) el.style.opacity = "0";
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;

      /* the hoop glides to its new place */
      if (s.ht < 1) {
        s.ht = Math.min(1, s.ht + dt / 1.1);
        const e = ease(s.ht);
        s.hoop = {
          cx: s.hFrom.cx + (s.hTo.cx - s.hFrom.cx) * e,
          cy: s.hFrom.cy + (s.hTo.cy - s.hFrom.cy) * e,
          s: s.hFrom.s + (s.hTo.s - s.hFrom.s) * e,
        };
        s.dirty = true;
      }

      if (s.mode === "flight") {
        flight(dt);
        s.dirty = true;
      } else if (s.mode === "return") {
        s.rt += dt;
        const t = Math.min(1, s.rt / s.rd);
        const e = ease(t);
        s.x = s.from.x + (SX - s.from.x) * e;
        s.y = s.from.y + (SY - s.from.y) * e - Math.sin(Math.PI * t) * s.arc;
        s.rot = s.from.rot * (1 - e);
        s.dirty = true;
        if (t >= 1) settle();
      }

      if (s.dirty) {
        draw();
        s.dirty = s.mode !== "idle" || s.ht < 1;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    resetRef.current = () => {
      s.mode = "idle";
      s.x = SX;
      s.y = SY;
      s.vx = s.vy = 0;
      s.rot = 0;
      s.dirty = true;
      levelRef.current = 1;
      setScore(0);
      setPlus([]);
      setPulse((p) => p + 1);
      window.clearTimeout(noteTimer);
      setNote(null);
      applyLevel(1);
    };

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(noteTimer);
      hit.removeEventListener("pointerdown", onDown);
      hit.removeEventListener("touchstart", stopScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div className="hg">
      <div className="hg-head">
        <div>
          <h1 className="hg-title">Page not found.</h1>
          <p className="hg-sub">This page is out of bounds. Shoot a few hoops instead.</p>
        </div>
        <div className="hg-score" aria-live="polite">
          <small>SCORE</small>
          <span key={score} className={`hg-num${score > 0 ? " pop" : ""}`}>{score}</span>
          <span key={`l${level}`} className={`hg-level${level > 1 ? " pop" : ""}`}>
            LEVEL <b>{level}</b>
          </span>
        </div>
      </div>

      <svg
        ref={svgRef}
        className="hg-stage"
        viewBox={`0 ${VB_Y} ${W} ${VB_H}`}
        role="img"
        aria-label="404 basketball game: pull the ball back and release to shoot it into the hoop"
      >
        {/* floor and pole (the pole follows the hoop) */}
        <line x1="20" y1={FLOOR} x2={W - 20} y2={FLOOR} className="hg-floor" />
        <rect ref={poleRef} x={BASE.cx + 62 - 2.5} y={BASE.cy - 50} width="5" height={FLOOR - (BASE.cy - 50)} rx="2.5" className="hg-pole" />
        <rect ref={baseRef} x={BASE.cx + 62 - 12.5} y={FLOOR - 5} width="25" height="5" rx="2" className="hg-pole" />

        {/* backboard and the back of the rim */}
        <g ref={hoopRef} transform={`translate(${BASE.cx} ${BASE.cy})`}>
          <line x1="50" y1="14" x2="62" y2="14" className="hg-bracket" />
          <rect x="42" y="-68" width="8" height="100" rx="3" className="hg-board" />
          <path d={`M${-HALF} 0 Q0 -11 ${HALF} 0`} className="hg-rim back" />
        </g>

        {/* 4 [0] 4 */}
        <text x={SX - 62} y={SY + 38} textAnchor="middle" className="hg-digit">4</text>
        <text x={SX + 62} y={SY + 38} textAnchor="middle" className="hg-digit">4</text>

        <g ref={slotRef} className="hg-slot">
          <circle cx={SX} cy={SY} r="25" className="hg-slot-ring" />
          <g key={pulse} className="hg-pulse">
            <circle cx={SX} cy={SY} r="29" className="hg-ring" />
            <circle cx={SX} cy={SY} r="29" className="hg-ring two" />
          </g>
        </g>
        <text x={SX} y={SY + 78} textAnchor="middle" className="hg-hint">Pull back &amp; release to shoot</text>

        {/* slingshot: tether and aim dots */}
        <line ref={tetherRef} x1={SX} y1={SY} x2={SX} y2={SY} className="hg-tether" style={{ opacity: 0 }} />
        {Array.from({ length: DOTS }, (_, k) => (
          <circle
            key={k}
            ref={(el) => {
              dotsRef.current[k] = el;
            }}
            r={Math.max(1.5, 3.4 - k * 0.13)}
            className="hg-dot"
            style={{ opacity: 0 }}
          />
        ))}

        {/* the ball */}
        <g ref={ballRef} transform={`translate(${SX} ${SY})`} className="hg-ball">
          <circle r={R} className="hg-ball-body" />
          <path d={`M0 ${-R} V${R} M${-R} 0 H${R} M-17 -17 Q-8 0 -17 17 M17 -17 Q8 0 17 17`} className="hg-seam" />
        </g>

        {/* front of the rim and the net, so the ball drops through them */}
        <g ref={frontRef} transform={`translate(${BASE.cx} ${BASE.cy})`}>
          <g key={swing} className={swing ? "hg-net swing" : "hg-net"}>
            <path d={NET} className="hg-netline" />
          </g>
          <path d={`M${-HALF} 0 Q0 11 ${HALF} 0`} className="hg-rim" />
          {plus.map((id) => (
            <g key={id} transform="translate(-18 -22)">
              <text className="hg-plus">+1</text>
            </g>
          ))}
        </g>

        {note && (
          <g key={note.id} className="hg-note">
            <text x={W / 2} y={VB_Y + 30} textAnchor="middle">{note.text}</text>
          </g>
        )}

        {/* grab zone (home slot) */}
        <circle ref={hitRef} cx={SX} cy={SY} r="42" className="hg-hit" />
      </svg>

      <div className="st-row hg-actions">
        <Link href="/" className="st-btn">Back to home</Link>
        <button type="button" className="st-btn ghost" onClick={() => resetRef.current()}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginRight: 7 }}>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset game
        </button>
      </div>
    </div>
  );
}
