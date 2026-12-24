// @ts-nocheck
/**
 * Thermal-receipt stage: ported from github.com/UlviShabanbayli/domvybe-receipt-checkout (MIT, js/app.js).
 * The paper (WebGL) and printer are the original renderer in ./receiptGl; the receipt text is real DOM
 * laid out in paper units (400 wide) and multiplied onto the GL paper. The checkout form, pay button and
 * decline path are gone: the sequence runs by itself (print summary → print confirmation block → tear).
 */
import { createRenderer } from "@/lib/receiptGl";

export interface ReceiptLine { qty: number; name: string; amt: number; variant?: string | null }
export interface ReceiptData {
  orderNumber: string;
  lines: ReceiptLine[];
  subtotal: number;
  shipping: number;
  /** express delivery chosen (shipping already includes its fee) */
  express?: boolean;
  discount: number;
  tax: number;
  total: number;
  payment?: string;
  /** pre-formatted money, e.g. (n) => "Rs. 1,500" */
  fmt: (n: number) => string;
}

export interface ReceiptStage {
  /** begin the print → tear sequence (resolves `done` when the sheet has settled) */
  start: () => void;
  done: Promise<void>;
  dispose: () => void;
}

const PI = Math.PI;
const RC = 21, ZIG = 8.5, CURL_MAX = PI * RC + 14;
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hash = (s: string) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 233280; return h || 2048; };

export function receiptHtml(d: ReceiptData) {
  const now = new Date();
  const M = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const p2 = (n: number) => String(n).padStart(2, "0");
  const stamp = `${p2(now.getDate())} ${M[now.getMonth()]} ${now.getFullYear()}   ${p2(now.getHours())}:${p2(now.getMinutes())}`;
  const MAX = 6;
  const rows = d.lines.slice(0, MAX).map((l) => `<tr class="ln"><td>${l.qty}</td><td>${esc(l.name)}${l.variant ? `<span class="vr">${esc(l.variant)}</span>` : ""}</td><td>${esc(d.fmt(l.amt))}</td></tr>`);
  if (d.lines.length > MAX) rows.push(`<tr class="ln"><td></td><td>+ ${d.lines.length - MAX} more item(s)</td><td></td></tr>`);
  const tot = (k: string, v: string) => `<div class="ln"><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
  return `
  <canvas class="rc-gl" aria-hidden="true"></canvas>
  <div class="cssprinter" aria-hidden="true"><i class="cp-slot"></i><i class="cp-led"></i></div>
  <div class="slotclip">
    <article class="paper" aria-label="Receipt">
      <div class="pbg" aria-hidden="true"></div><i class="plip" aria-hidden="true"></i>
      <div class="ink">
        <div class="lead" aria-hidden="true"></div>
        <img class="r-logo ln" src="/images/logo.png" alt="Smart Prep Station" crossorigin="anonymous">
        <p class="r-meta ln">Order confirmation</p>
        <p class="r-meta2 ln">ORDER #${esc(d.orderNumber)}   ${stamp}</p>
        <p class="r-rule ln" aria-hidden="true">----------------------------------------------</p>
        <table class="r-items"><caption class="sr">Items</caption><colgroup><col style="width:calc(var(--u)*26px)"><col><col style="width:calc(var(--u)*118px)"></colgroup><tbody>${rows.join("")}</tbody></table>
        <p class="r-rule ln" aria-hidden="true">----------------------------------------------</p>
        <dl class="r-tot">
          ${tot("SUBTOTAL", d.fmt(d.subtotal))}
          ${tot(d.express ? "SHIPPING (EXPRESS)" : "SHIPPING", d.shipping ? d.fmt(d.shipping) : "FREE")}
          ${d.tax ? tot("TAX", d.fmt(d.tax)) : ""}
          ${d.discount ? tot("DISCOUNT", "-" + d.fmt(d.discount)) : ""}
        </dl>
        <p class="r-rule r-eq ln" aria-hidden="true">==============================================</p>
        <dl class="r-total ln"><dt>TOTAL</dt><dd>${esc(d.fmt(d.total))}</dd></dl>
        <p class="r-card ln">${esc((d.payment || "").toUpperCase())}</p>
        <div class="r-tail" aria-hidden="true"></div>
      </div>
    </article>
  </div>`;
}

export function createReceiptStage(root: HTMLElement, data: ReceiptData): ReceiptStage {
  root.classList.remove("no-gl", "ready", "torn"); // a stage disposed on this same element must not leave the CSS fallback behind
  root.innerHTML = receiptHtml(data);
  root.style.opacity = "0"; // hidden until start(); set before the class so no fade-out flash
  root.classList.add("rcpt");
  const $ = (s: string) => root.querySelector(s) as HTMLElement;
  const rmq = matchMedia("(prefers-reduced-motion: reduce)");
  let RM = rmq.matches;
  const el = { stage: root, fx: root, canvas: $(".rc-gl") as HTMLCanvasElement, clip: $(".slotclip"), paper: $(".paper"), ink: $(".ink"), tail: $(".r-tail"), cp: $(".cssprinter"), cpSlot: $(".cp-slot"), cpLed: $(".cp-led") };

  const S: any = { phase: "boot", L: 0, L0: 0, L1: 0, curl: 0, Rc: RC, RcT: RC, tilt: [0, 0], tiltT: [0, 0], light: [-0.42, -0.62, 0.66], lightX: 0, lightXT: 0, printing: false, torn: null, stubL: 6.5, led: "ready", ledT0: 0, lines: [], warm: 0 };
  const G: any = { W: 1, H: 1, u: 1, dpr: 1, cx: 0, left: 0, slot: 0, pcy: 0, hw: 0, hh: 0 };
  let disposed = false;
  let renderer: any = null;
  try { renderer = createRenderer(el.canvas); } catch (e) { renderer = null; }
  if (!renderer) root.classList.add("no-gl");
  const onLost = (e: Event) => { e.preventDefault(); if (disposed) return; renderer = null; root.classList.add("no-gl"); layout(); draw(performance.now()); };
  el.canvas.addEventListener("webglcontextlost", onLost);

  // thermal ink speckle (mask on the DOM text)
  {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    if (g) {
      const im = g.createImageData(256, 256); const d = im.data; let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4; let a = 1; const q = r();
        if (q < .035) a = .25 + r() * .5; else if (q < .08) a = .84;
        if (y % 3 === 0) a *= .9;
        d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.round(a * 255);
      }
      g.putImageData(im, 0, 0);
      root.style.setProperty("--speckle", `url(${c.toDataURL("image/png")})`);
    }
  }

  // ------------------------------------------------ approval block (printed after the summary)
  function block() {
    const seed0 = hash(data.orderNumber);
    let bars = "", x = 0, seed = seed0;
    while (x < 230) { seed = (seed * 9301 + 49297) % 233280; const w = 1.2 + (seed % 4) * 1.1; if (x + w > 232) break; bars += `<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="30"/>`; x += w + 1.4 + (seed % 3) * 1.2; }
    const frag = document.createElement("div"); frag.className = "r-block";
    frag.innerHTML = `<p class="r-rule ln" aria-hidden="true">----------------------------------------------</p>
      <p class="r-ok ln"><span>CONFIRMED</span></p>
      <svg class="r-bar ln" viewBox="0 0 232 30" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">${bars}</svg>
      <p class="r-thanks ln">THANK YOU · SEE YOU SOON</p>`;
    frag.querySelectorAll(".ln").forEach((n) => n.classList.add("wet"));
    el.ink.insertBefore(frag, el.tail);
    measure();
  }

  // ------------------------------------------------ layout
  function snap(v: number) { const d = devicePixelRatio || 1; return Math.round(v * d) / d; }
  function layout() {
    const r = el.stage.getBoundingClientRect();
    G.W = Math.max(1, r.width); G.H = Math.max(1, r.height); G.dpr = Math.min(devicePixelRatio || 1, 2);
    const u = Math.min(G.W / 600, G.H / 790); G.u = u;
    el.stage.style.setProperty("--u", u.toFixed(5));
    G.hw = 280 * u; G.hh = 68 * u;
    G.pcy = G.H - 32 * u - G.hh; G.slot = G.pcy - G.hh + 30 * u;
    G.left = snap(G.W / 2 - 200 * u); G.cx = G.left + 200 * u;
    el.clip.style.height = G.slot + "px";
    if (renderer) renderer.resize(G.W, G.H, G.dpr);
    Object.assign(el.cp.style, { left: (G.cx - G.hw) + "px", top: (G.pcy - G.hh) + "px", width: G.hw * 2 + "px", height: G.hh * 2 + "px" });
    Object.assign(el.cpSlot.style, { left: (G.left - 9 * u - (G.cx - G.hw)) + "px", top: (G.slot - (G.pcy - G.hh)) + "px", width: (400 + 18) * u + "px" });
    Object.assign(el.cpLed.style, { left: (G.hw * 2 - 56 * u - 5.5) + "px", top: (G.hh + 10 * u - 5.5) + "px" });
    if (S.torn) { S.torn.left = G.left; S.torn.slotP = snap(G.slot - S.torn.L * u) + S.torn.L * u; }
    measure();
  }
  function measure() {
    if (S.torn) return;
    el.paper.style.transform = "translate(0px, 0px)";
    const pr = el.paper.getBoundingClientRect(), u = G.u;
    S.lines = [...el.ink.querySelectorAll(".ln")].map((n: any) => { const b = n.getBoundingClientRect(); return { n, y0: (b.top - pr.top) / u, y1: (b.bottom - pr.top) / u }; });
    S.L1 = (el.tail.getBoundingClientRect().bottom - pr.top) / u;
    const rules = el.ink.querySelectorAll(".r-rule"); S.L0 = rules.length ? (rules[0].getBoundingClientRect().bottom - pr.top) / u + 3 : 0;
    applyPaper();
  }

  // ------------------------------------------------ scheduler (sleeps at rest)
  let raf = 0, last = 0;
  const tasks = new Set<any>();
  function kick() { if (!raf && !disposed) raf = requestAnimationFrame(frame); }
  function frame(now: number) {
    raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    for (const t of [...tasks]) if (!t(dt, now)) tasks.delete(t);
    const active = easeAll(dt);
    draw(now);
    if (tasks.size || active || S.printing || ledAnimating(now)) kick(); else last = 0;
  }
  function easeAll(dt: number) {
    let act = false; const k = 1 - Math.exp(-dt * (RM ? 60 : 9));
    const ap = (a: number, b: number) => { const d = b - a; if (Math.abs(d) > 1e-4) { act = true; return a + d * k; } return b; };
    S.tilt[0] = ap(S.tilt[0], S.tiltT[0]); S.tilt[1] = ap(S.tilt[1], S.tiltT[1]); S.Rc = ap(S.Rc, S.RcT); S.lightX = ap(S.lightX, S.lightXT);
    return act;
  }
  function ledAnimating(now: number) { return S.led === "busy" || (S.led === "flash" && now - S.ledT0 < 900); }
  function setLed(s: string) { S.led = s; S.ledT0 = performance.now(); el.cpLed.dataset.s = s === "flash" ? "busy" : s; kick(); }
  function ledColor(now: number) {
    const t = (now - S.ledT0) / 1000;
    switch (S.led) {
      case "busy": { const on = Math.sin(t * PI * 2 * 3.2) > -0.2 ? 1 : .18; return [1, .66, .24, on]; }
      case "off": return [0, 0, 0, 0];
      default: return [.85, .70, .48, 1];
    }
  }

  // ------------------------------------------------ per-frame output (GL + DOM transform)
  function tornModel(T: any, withPaperOrigin: boolean) {
    const u = G.u, p = T.pose;
    const pivX = T.left + 200 * u, pivY = T.slotP;
    let m = new DOMMatrix().translate(pivX + p.dx * u, pivY + p.dy * u, p.dz * u)
      .rotateAxisAngle(0, 0, 1, p.rz).rotateAxisAngle(1, 0, 0, p.rx).translate(-pivX, -pivY, 0);
    if (withPaperOrigin) m = m.translate(T.left, T.slotP - T.L * u);
    return m;
  }
  function applyPaper() {
    const u = G.u;
    if (!S.torn) {
      const top = snap(G.slot - S.L * u);
      el.paper.style.transform = `translate(${G.left}px, ${top}px)`;
      el.paper.style.opacity = "";
      return top;
    }
    const T = S.torn, p = T.pose;
    if (Math.abs(p.rx) < 1e-3 && Math.abs(p.dz) < 1e-3) {
      const m = tornModel(T, true);
      el.paper.style.transform = `matrix(${m.a},${m.b},${m.c},${m.d},${snap(m.e)},${snap(m.f)})`;
    } else {
      const o = [G.W / 2, G.H / 2], F = 2300 * u;
      const P = new DOMMatrix(); P.m34 = -1 / F;
      const M = new DOMMatrix().translate(o[0], o[1]).multiply(P).translate(-o[0], -o[1]).multiply(tornModel(T, true));
      el.paper.style.transform = M.toString();
    }
    el.paper.style.opacity = T.alpha < 1 ? T.alpha.toFixed(3) : "";
    return null;
  }
  function draw(now: number) {
    const top = applyPaper();
    if (!renderer) return;
    const u = G.u, t = now / 1000;
    const tail = Math.max(S.curl - PI * S.Rc, 0);
    const fr: any = {
      u, O: [G.W / 2, G.H / 2], F: 2300 * u, light: [S.light[0] + S.lightX, S.light[1], S.light[2]], warm: S.warm,
      printer: { cx: G.cx, cy: G.pcy, hw: G.hw, hh: G.hh }, slot: G.slot, px: [G.left, G.left + 400 * u], led: ledColor(now),
      buzz: S.printing && !RM ? Math.sin(t * 330) * .35 : 0,
    };
    if (!S.torn) {
      const slotP = top + S.L * u, flatTop = slotP - (S.L - S.curl) * u;
      fr.paper = { L: S.L, curl: S.curl, Rc: S.Rc, below: 14, zigTop: ZIG, zigBot: 0, botCut: -14, attached: 1, alpha: 1, left: G.left, slot: slotP, model: null, tilt: S.tilt };
      fr.shadow = { pr: [G.left, flatTop, G.left + 400 * u, slotP], lr: S.curl > 4 ? [G.left, flatTop - S.Rc * u, G.left + 400 * u, flatTop + tail * u] : [0, 0, 0, 0], rz: 0, tx: 0, ty: 0, piv: [0, 0], lift: 0, alpha: 1 };
    } else {
      const T = S.torn, p = T.pose, m = tornModel(T, false);
      const flatTop = T.slotP - (T.L - S.curl) * u;
      fr.paper = { L: T.L, curl: S.curl, Rc: S.Rc, below: 0, zigTop: ZIG, zigBot: ZIG, botCut: 0, attached: 0, alpha: T.alpha, left: T.left, slot: T.slotP, model: m.toFloat32Array(), tilt: S.tilt };
      fr.stub = { L: S.stubL, curl: Math.max(0, Math.min(CURL_MAX, (S.stubL - 24) * .75)), Rc: RC, below: 14, zigTop: ZIG, zigBot: 0, botCut: -14, attached: 1, alpha: 1, left: G.left, slot: G.slot, model: null, tilt: [0, 0] };
      fr.shadow = { pr: [T.left, flatTop, T.left + 400 * u, T.slotP], lr: [T.left, flatTop - S.Rc * u, T.left + 400 * u, flatTop + tail * u],
        rz: p.rz * PI / 180, tx: p.dx * u, ty: p.dy * u, piv: [T.left + 200 * u, T.slotP], lift: T.lift + Math.max(0, p.dz) / 40 + Math.abs(p.rx) / 8, alpha: T.alpha };
    }
    const sp = fr.shadow, rot = Math.abs(sp.rz) * 200 * u + Math.abs(sp.ty) + 40 * u * (1 + sp.lift);
    fr.bbox = [Math.max(0, Math.min(sp.pr[0], G.cx - G.hw) - 30 * u - rot), Math.max(0, sp.lr[1] && sp.lr[3] ? Math.min(sp.pr[1], sp.lr[1]) - 30 * u - rot : sp.pr[1] - 30 * u - rot),
      Math.min(G.W, Math.max(sp.pr[2], G.cx + G.hw) + 70 * u + rot), Math.min(G.H, G.pcy + G.hh + 90 * u)];
    renderer.render(fr);
  }

  // ------------------------------------------------ printing
  const updateCurl = () => { S.curl = Math.max(0, Math.min(CURL_MAX, (S.L - 24) * .75)); };
  function develop(instant: boolean) {
    for (const ln of S.lines) {
      if (!ln.n.classList.contains("wet") || ln.y1 > S.L + 2) continue;
      if (instant) { ln.n.style.transition = "none"; ln.n.classList.remove("wet"); void ln.n.offsetWidth; ln.n.style.transition = ""; } else ln.n.classList.remove("wet");
    }
  }
  function print(toL: number) {
    if (RM) { S.L = toL; updateCurl(); develop(true); kick(); return Promise.resolve(); }
    return new Promise<void>((res) => {
      S.printing = true; let t = 0; setLed("busy");
      tasks.add((dt: number) => {
        t += dt;
        const v = S.L < S.L0 - 2 ? 360 : 150;           // leader + header feed fast, then one line per head pulse
        const speed = v * (1 - Math.cos(PI * 2 * 7 * t));
        S.L = Math.min(toL, S.L + speed * dt); updateCurl(); develop(false);
        if (S.L >= toL - 1e-3) { S.L = toL; S.printing = false; develop(false); res(); return false; }
        return true;
      });
      kick();
    });
  }
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, RM ? 0 : ms));

  // ------------------------------------------------ tearing
  function runSprings(T: any, dt: number) {
    let act = false;
    for (const key in T._t) {
      const tg = T._t[key]; let v = T._v[key]; const k = T.k || 140, c = T.c || 15;
      const sub = 4, h = dt / sub;
      for (let i = 0; i < sub; i++) { v += (k * (tg - T.pose[key]) - c * v) * h; T.pose[key] += v * h; }
      T._v[key] = v;
      if (Math.abs(tg - T.pose[key]) < 2e-3 && Math.abs(v) < 2e-3) { T.pose[key] = tg; T._v[key] = 0; } else act = true;
    }
    return act;
  }
  function tween(ms: number, fn: (k: number) => void) { return new Promise<void>((res) => { if (RM) { fn(1); res(); return; } let t = 0; tasks.add((dt: number) => { t += dt * 1000; const k = Math.min(1, t / ms); fn(k); if (k >= 1) { res(); return false; } return true; }); kick(); }); }
  const easeIO = (k: number) => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

  async function tear() {
    const u = G.u;
    const top = snap(G.slot - S.L * u);
    S.torn = { L: S.L, left: G.left, slotP: top + S.L * u, pose: { dx: 0, dy: 0, dz: 0, rx: 0, rz: 0 }, alpha: 1, lift: 0, _v: {}, _t: {} };
    const T = S.torn;
    el.paper.classList.add("torn");
    el.fx.appendChild(el.paper);                       // out of the slot clip: it is a free sheet now
    S.stubL = ZIG;
    if (RM) { Object.assign(T.pose, { dy: -10, rz: -1 }); T.lift = .35; kick(); return; }
    await tween(230, (k) => { const e = easeIO(k); T.pose.dy = -3 * e; T.pose.rx = 2.6 * e; });                       // tension
    await tween(300, (k) => { const e = easeIO(k), rz = 2.2 * e, a = rz * PI / 180; T.pose.rz = rz; T.pose.dx = 200 * (1 - Math.cos(a)); T.pose.dy = -3 - 200 * Math.sin(a) - 4 * e; }); // rip
    T.k = 120; T.c = 13;                                                                                                // pops forward
    T._t = { dx: 0, dy: -34, dz: 46, rx: -4, rz: -3.2 }; T._v = { dx: -40, dy: -160, dz: 120, rx: -30, rz: -26 };
    let settled = false;
    const tick = (dt: number) => { const act = runSprings(T, dt); T.lift = Math.min(.35, T.lift + dt * 1.4); return act || !settled; };
    tasks.add(tick); kick();
    await wait(300);
    T.k = 90; T.c = 12.5; T._t = { dx: 0, dy: -10, dz: 0, rx: 0, rz: -1 };
    settled = true;
    await new Promise<void>((res) => { const chk = () => { if (disposed || !tasks.has(tick)) res(); else setTimeout(chk, 60); }; chk(); });
    kick();
    root.classList.add("interactive");
    swing = true; S.swingT = { rz: -1, dx: 0, dy: -10, rx: 0 };
  }

  // ------------------------------------------------ cursor swing: the sheet leans and swings a little towards the pointer
  let swing = false;
  const swingState = { x: 0, y: 0 };
  function onPointer(e: PointerEvent) {
    if (!swing || RM || disposed) return;
    const r = root.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    swingState.x = nx; swingState.y = ny;
    S.tiltT[0] = nx * 0.16; S.tiltT[1] = ny * 0.10; S.lightXT = nx * 0.25;
    S.swingT = { rz: -1 - nx * 1.6, dx: nx * 7, dy: -10 + ny * 3.5, rx: ny * 2.2 };
    startSwing();
  }
  function onLeave() { S.tiltT[0] = S.tiltT[1] = 0; S.lightXT = 0; S.swingT = { rz: -1, dx: 0, dy: -10, rx: 0 }; startSwing(); }
  let swingTask: any = null;
  function startSwing() {
    const T = S.torn; if (!T || !S.swingT) { kick(); return; }
    T.k = 55; T.c = 8.5;
    if (!swingTask) {
      swingTask = (dt: number) => { T._t = { ...S.swingT, dz: 0 }; T._v = T._v || {}; for (const k in T._t) if (T._v[k] === undefined) T._v[k] = 0; const a = runSprings(T, dt); if (!a) swingTask = null; return a; };
      tasks.add(swingTask);
    }
    kick();
  }
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerleave", onLeave);
  document.addEventListener("mouseleave", onLeave);

  // ------------------------------------------------ boot (hidden, so "start" has zero delay) and run
  let resolveDone: () => void; const done = new Promise<void>((r) => (resolveDone = r));
  const ro = new ResizeObserver(() => requestAnimationFrame(() => { if (!disposed) { layout(); draw(performance.now()); } }));
  ro.observe(root);
  const booted = (async () => {
    try { await Promise.race([Promise.all(['500 14px "IBM Plex Mono"', '700 22px "IBM Plex Mono"', '600 10px "IBM Plex Mono"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    try { const img = el.ink.querySelector(".r-logo") as HTMLImageElement; if (img && !img.complete) await Promise.race([new Promise((r) => { img.onload = img.onerror = r; }), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    layout();
    for (const ln of S.lines) ln.n.classList.add("wet");
    S.L = S.stubL; updateCurl();
    root.classList.add("ready");
    draw(performance.now());
    S.phase = "idle";
  })();

  let started = false;
  async function run() {
    await booted;
    if (disposed) return;
    root.style.transition = "opacity .5s ease"; void root.offsetWidth; root.style.opacity = "1";
    await wait(380);
    await print(S.L1);                                  // the order summary
    setLed("ready"); await wait(420);
    block(); await print(S.L1);                         // confirmation + barcode
    setLed("ready"); await wait(260);
    await tear();
    await wait(500);
    resolveDone();
  }

  return {
    start() { if (started) return; started = true; run(); },
    done,
    dispose() {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect(); tasks.clear();
      el.canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("pointermove", onPointer); window.removeEventListener("pointerleave", onLeave);
      try { renderer && el.canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) {}
      root.innerHTML = "";
    },
  };
}
