// Corner peel (mirror of verify-email/peel.ts): the login page curls away from
// the top-LEFT corner toward the right, then the destination page is shown.
let running = false;

type Pt = [number, number];
const clip = (W: number, H: number, m: Pt, n: Pt, keep: 1 | -1): Pt[] => {
  const P: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]], out: Pt[] = [];
  const d = (p: Pt) => keep * ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]);
  for (let i = 0; i < 4; i++) {
    const a = P[i], b = P[(i + 1) % 4], da = d(a), db = d(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
};
const poly = (p: Pt[]) =>
  p.length < 3
    ? "polygon(0 0,0 0,0 0)"
    : "polygon(" + p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",") + ")";
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Resolves true once the image is loaded and decoded, false on error/timeout (never rejects). */
export function preloadImage(src: string, timeoutMs = 6000): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const t = setTimeout(() => resolve(false), timeoutMs);
    const done = (ok: boolean) => { clearTimeout(t); resolve(ok); };
    img.onload = () => (img.decode ? img.decode().catch(() => {}).finally(() => done(true)) : done(true));
    img.onerror = () => done(false);
    img.src = src;
  });
}

/**
 * @param opts.backdrop  an ALREADY-LOADED image (see preloadImage) shown under the peel
 *                       instead of a blank page, so the destination's look is revealed
 */
export function peelFromLeft(
  stage: HTMLElement,
  onDone: () => void,
  opts: { ms?: number; backdrop?: string } = {}
) {
  const ms = opts.ms ?? 1500;
  if (running) return; // plays once, even on double-click or Strict Mode
  running = true;
  const W = window.innerWidth, H = window.innerHeight;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const under = document.createElement("div"); // page revealed underneath
  under.style.cssText = "position:fixed;inset:0;z-index:0;background:#f3ede3;transition:opacity .3s";
  if (opts.backdrop) {
    const hh = stage.querySelector<HTMLElement>(".site-hdr")?.getBoundingClientRect().height ?? 70;
    const m = "linear-gradient(to bottom,transparent 0%,#000 18%,#000 72%,transparent 100%)";
    const img = document.createElement("div"); // mirrors the landing hero background
    img.style.cssText = `position:absolute;left:0;right:0;top:${hh}px;bottom:0;background:url("${opts.backdrop}") center/cover no-repeat;opacity:.9;-webkit-mask-image:${m};mask-image:${m}`;
    under.appendChild(img);
  }
  const shell = document.createElement("div"); // holds the folded flap + shadow
  shell.style.cssText =
    "position:fixed;inset:0;z-index:9999;pointer-events:none;filter:drop-shadow(8px 6px 12px rgba(70,48,25,.35))";
  const flap = document.createElement("div");
  flap.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0`;
  shell.appendChild(flap);
  document.body.append(under, shell);
  stage.style.position = "relative";
  stage.style.zIndex = "1";

  const draw = (s: number) => {
    const C: Pt = [0, 0], C2: Pt = [s * W * 1.6, s * H * 1.1];
    const m: Pt = [(C[0] + C2[0]) / 2, (C[1] + C2[1]) / 2];
    let nx = C[0] - C2[0], ny = C[1] - C2[1];
    const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    const n: Pt = [nx, ny];
    stage.style.clipPath = poly(clip(W, H, m, n, -1));
    flap.style.clipPath = poly(clip(W, H, m, n, 1));
    const mu = m[0] * nx + m[1] * ny;
    flap.style.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * mu * nx},${2 * mu * ny})`;
    const ang = Math.atan2(nx, -ny);
    const GL = Math.abs(W * Math.sin(ang)) + Math.abs(H * Math.cos(ang));
    const s0 = (m[0] - W / 2) * nx + (m[1] - H / 2) * ny + GL / 2;
    flap.style.background = `linear-gradient(${(ang * 180) / Math.PI}deg,#baa88c ${s0 - 2}px,#fbf8f1 ${s0 + 26}px,#e8dfcc ${s0 + 110}px,#d8c3a3 ${s0 + 400}px)`;
  };

  const dur = reduce ? 10 : ms, t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / dur);
    draw(ease(t) * 1.55);
    if (t < 1) return requestAnimationFrame(step);
    const startPath = location.pathname;
    onDone(); // navigate while the screen is already empty
    // keep the cover until the next page is mounted (max 4s), then clean up
    const t1 = performance.now();
    const clean = () => {
      if (location.pathname === startPath && performance.now() - t1 < 4000) return setTimeout(clean, 100);
      if (location.pathname === startPath) stage.style.clipPath = ""; // navigation failed: restore page
      under.style.opacity = "0"; // fade the backdrop out into the real page
      setTimeout(() => { under.remove(); shell.remove(); running = false; }, 320);
    };
    setTimeout(clean, 400);
  };
  requestAnimationFrame(step);
}
