/**
 * Fly-to-bag animation.
 * The book (a transparent render of the 3D model, or a cover image) is rebuilt as a small
 * self-contained element, shrunk and carried to the bag icon along a curved (quadratic bezier)
 * path. On the way its body turns see-through while a thin outline stays visible, then it drops
 * into the icon. Everything is inline-styled, so it looks the same wherever it was launched from.
 */
export interface FlyOptions {
  /** Where the flyer starts (the book's bounding rect). */
  from: DOMRect;
  /** `image` is a transparent render of the 3D book: no card background or crop */
  model?: boolean;
  image?: string;
  color?: string;
  /** kept for older callers; the flyer is rebuilt rather than cloned */
  clone?: HTMLElement | null;
  onLand?: () => void;
}

export const FLY_MS = 1050;

export function getBagTarget(): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>("[data-bag-target]"));
  // the visible one (a hidden header can carry the attribute too)
  return all.find((el) => el.getBoundingClientRect().width > 0) ?? all[0] ?? null;
}

export function bumpBag() {
  const el = getBagTarget();
  if (!el) return;
  el.classList.remove("is-bump");
  void el.offsetWidth; // restart the animation
  el.classList.add("is-bump");
  window.setTimeout(() => el.classList.remove("is-bump"), 600);
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function flyToBag({ from, image, color, model, onLand }: FlyOptions): void {
  const target = getBagTarget();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    onLand?.();
    bumpBag();
  };
  if (!target || reduced || from.width < 2 || from.height < 2) {
    land();
    return;
  }

  const icon = target.querySelector("svg") || target;
  const t = icon.getBoundingClientRect();
  const x0 = from.left + from.width / 2;
  const y0 = from.top + from.height / 2;
  const x2 = t.left + t.width / 2;
  const y2 = t.top + t.height / 2;
  // control point: halfway across, lifted well above both ends, so the path is a clear arc
  // (the arc's top stays on screen: peakY is where the path actually crests)
  const peakY = Math.max(36, Math.min(y0, y2) - 110);
  const x1 = x0 + (x2 - x0) * 0.35;
  // lift the control point until the curve's highest point is exactly peakY
  const crest = (cy: number) => {
    let m = Infinity;
    for (let k = 0; k <= 40; k++) {
      const e = k / 40, u = 1 - e;
      m = Math.min(m, u * u * y0 + 2 * u * e * cy + e * e * y2);
    }
    return m;
  };
  let lo = -2000, hi = Math.min(y0, y2);
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2;
    if (crest(mid) > peakY) hi = mid;
    else lo = mid;
  }
  const y1 = (lo + hi) / 2;
  const endScale = Math.max(0.06, Math.min(0.2, (t.height * 0.9) / from.height));

  const flyer = document.createElement("div");
  flyer.className = "flyer";
  Object.assign(flyer.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: "2147483000",
    pointerEvents: "none",
    willChange: "transform, opacity",
    transformOrigin: "50% 50%",
  } as Partial<CSSStyleDeclaration>);

  const body = document.createElement("div");
  Object.assign(body.style, {
    position: "absolute",
    inset: "0",
    borderRadius: model ? "0" : "3px 6px 6px 3px",
    background: image
      ? model
        ? `url("${image}") center/contain no-repeat`
        : `${color || "#b9a68a"} url("${image}") center/cover no-repeat`
      : color || "#b9a68a",
    boxShadow: model ? "none" : "0 18px 40px -16px rgba(70,48,25,.5)",
    filter: model ? "drop-shadow(0 12px 14px rgba(70,48,25,.3))" : "none",
  } as Partial<CSSStyleDeclaration>);

  // outline that stays visible after the body has gone see-through
  const edge = document.createElement("div");
  Object.assign(edge.style, {
    position: "absolute",
    inset: model ? "6% 8%" : "0",
    border: "2px solid rgba(42,37,33,.9)",
    borderRadius: "5px",
    opacity: "0",
    boxSizing: "border-box",
  } as Partial<CSSStyleDeclaration>);

  flyer.append(body, edge);
  document.body.appendChild(flyer);

  const start = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const p = clamp((now - start) / FLY_MS);
    const e = ease(p);
    const u = 1 - e;
    const x = u * u * x0 + 2 * u * e * x1 + e * e * x2;
    const y = u * u * y0 + 2 * u * e * y1 + e * e * y2;
    const s = 1 + (endScale - 1) * e;
    const rot = -16 * Math.sin(Math.PI * Math.min(1, e * 1.1));
    flyer.style.transform = `translate(${x - x0}px, ${y - y0}px) scale(${s}) rotate(${rot}deg)`;
    // body: solid -> see-through between 12% and 45% of the flight; outline fades in as it goes
    const seeThrough = clamp((p - 0.12) / 0.33);
    body.style.opacity = String(1 - 0.82 * seeThrough);
    edge.style.opacity = String(seeThrough);
    // dropping into the icon
    flyer.style.opacity = String(p > 0.88 ? 1 - (p - 0.88) / 0.12 : 1);
    if (p < 1) raf = requestAnimationFrame(step);
    else {
      flyer.remove();
      land();
    }
  };
  raf = requestAnimationFrame(step);
  // safety net: if frames are throttled (background tab), still finish
  window.setTimeout(() => {
    if (landed) return;
    cancelAnimationFrame(raf);
    flyer.remove();
    land();
  }, FLY_MS + 1500);
}
