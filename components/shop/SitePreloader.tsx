"use client";

import { useEffect, useRef } from "react";
import "./site-preloader.css";
import { loadManifest, warm, isWarm, writeStamp } from "@/lib/preloader/assets";

// The intro is a pre-rendered video, so it starts at once and costs nothing to run. Two versions: a 1920x1080 one for
// landscape screens and a 1080x1920 one for portrait phones. While it plays, every model and image downloads.
// `box` = where the finished logo sits in each video's last frame, in that video's own pixels.
const VARIANTS = {
  laptop: { src: "/preloader/intro-laptop.mp4", w: 1920, h: 1080, box: [382, 379, 1538, 702] },
  phone: { src: "/preloader/intro-phone.mp4", w: 1080, h: 1920, box: [180, 859, 900, 1061] },
};
const LOGO_BOX = [108, 268, 1264, 592];   // ink box of the logo in its own coordinates (the SVG outline)
const INK = "#29221d";                    // the logo colour inside the videos

function script(src: string) {
  return new Promise<void>((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => rej(new Error(src));
    document.head.appendChild(s);
  });
}

/** ink box of /images/logo.png as fractions of the image, so the flying logo lands exactly on the visible header logo */
function headerInk(img: HTMLImageElement) {
  try {
    const c = document.createElement("canvas"); const w = img.naturalWidth || 640, h = img.naturalHeight || 184;
    c.width = w; c.height = h; const g = c.getContext("2d")!; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0) return { x0: x0 / w, y0: y0 / h, x1: (x1 + 1) / w, y1: (y1 + 1) / h };
  } catch {}
  return { x0: 0, y0: 0, x1: 1, y1: 1 };
}

export default function SitePreloader() {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const skipBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    let dead = false;

    // ---- returning visitor: no animation. Quietly re-check the cache and top up anything missing. ----
    if (!html.hasAttribute("data-sps-pre")) {
      const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 2500));
      idle(async () => {
        const m = await loadManifest();
        if (dead || !m.urls.length) return;
        if (!(await isWarm(m)) || m.extra.length) await warm(m, () => {}, 2);
      });
      return () => { dead = true; };
    }

    // ---- first visit (or cache older than 7 days): the video plays at once while everything downloads ----
    const v = video.current!;
    const VAR = window.matchMedia("(max-aspect-ratio: 1/1)").matches ? VARIANTS.phone : VARIANTS.laptop;
    let assetsDone = false, animDone = false, skipped = false, flown = false, loadStarted = false;
    const timers: number[] = [];

    const skipOn = (on: boolean) => skipBtn.current?.classList.toggle("is-on", on);

    function leave() {
      root.current?.classList.add("is-leaving");
      timers.push(window.setTimeout(() => html.removeAttribute("data-sps-pre"), 750));
    }

    async function fly() {
      if (flown || dead) return; flown = true; skipOn(false);
      const r = root.current;
      const target = document.querySelector<HTMLImageElement>(".shop-bookshop .brand-logo");
      const tr = target?.getBoundingClientRect();
      const pieces = (window as any).SPS_LOGO?.pieces as Record<string, { d: string }> | undefined;
      if (!r || !target || !tr || tr.width < 4 || !pieces) return leave();

      const ink = headerInk(target);
      const vr = v.getBoundingClientRect();
      const k = Math.max(vr.width / VAR.w, vr.height / VAR.h);   // object-fit: cover
      const ox = vr.left + (vr.width - VAR.w * k) / 2, oy = vr.top + (vr.height - VAR.h * k) / 2;
      const bw = LOGO_BOX[2] - LOGO_BOX[0], bh = LOGO_BOX[3] - LOGO_BOX[1];
      const src = { l: ox + VAR.box[0] * k, t: oy + VAR.box[1] * k, w: (VAR.box[2] - VAR.box[0]) * k, h: (VAR.box[3] - VAR.box[1]) * k };
      const s = ((ink.x1 - ink.x0) * tr.width) / src.w;
      const dstL = tr.left + ink.x0 * tr.width;
      const dstT = tr.top + ((ink.y0 + ink.y1) / 2) * tr.height - (src.h * s) / 2;

      // the same logo as a vector element, placed exactly over the video's logo, then carried to the header
      const names = ["S", "M", "A", "R", "T", "nibmark", "cap", "tassel", "p0_P", "p1_R", "p2_E", "p3_P", "p4_S", "p5_T", "p6_A", "p7_T", "p8_I", "p9_O", "p10_N"];
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "sps-fly-logo");
      svg.setAttribute("viewBox", `${LOGO_BOX[0]} ${LOGO_BOX[1]} ${bw} ${bh}`);
      svg.setAttribute("aria-hidden", "true");
      Object.assign(svg.style, { left: src.l + "px", top: src.t + "px", width: src.w + "px", height: src.h + "px" });
      for (const n of names) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", pieces[n].d); p.setAttribute("fill", INK); p.setAttribute("fill-rule", "evenodd"); svg.appendChild(p); }
      document.body.appendChild(svg);
      v.style.visibility = "hidden";               // same frame: the SVG now carries the logo

      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const anim = svg.animate(
        [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${dstL - src.l}px, ${dstT - src.t}px) scale(${s})` }],
        { duration: reduce ? 1 : 1000, delay: 100, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" }
      );
      timers.push(window.setTimeout(() => r.classList.add("is-leaving"), 180));   // the site fades in underneath
      anim.onfinish = () => {
        html.removeAttribute("data-sps-pre");        // the real header logo shows again, same place, same size
        requestAnimationFrame(() => requestAnimationFrame(() => svg.remove()));
      };
    }

    function maybeFinish() {
      if (!assetsDone || (!animDone && !skipped) || flown) return;
      if (skipped) { // jump to the video's last frame (the finished logo), then fly
        let went = false; const go = () => { if (!went) { went = true; timers.push(window.setTimeout(fly, 150)); } };
        v.addEventListener("seeked", go, { once: true });
        try { v.pause(); v.currentTime = Math.max(0, (v.duration || 24) - 0.04); } catch { go(); }
        timers.push(window.setTimeout(go, 900));
      } else timers.push(window.setTimeout(fly, 400));
    }

    function skip() { if (assetsDone && !animDone && !skipped && !flown) { skipped = true; skipOn(false); maybeFinish(); } }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    skipBtn.current?.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);

    async function load() {
      if (loadStarted) return; loadStarted = true;
      const m = await loadManifest();
      if (dead) return;
      if (m.urls.length) {
        const res = await warm(m, () => {}, 4);
        if (dead) return;
        if (res.staticFailed === 0) writeStamp(m.version);   // remembered for 7 days only if everything really downloaded
      }
      assetsDone = true;
      skipOn(!animDone && !flown);
      maybeFinish();
    }

    v.addEventListener("ended", () => { animDone = true; maybeFinish(); });
    // the video gets the bandwidth first; downloads start as soon as it can play (or after 1.5 s at the latest)
    v.addEventListener("canplay", () => load(), { once: true });
    timers.push(window.setTimeout(load, 1500));
    // anything wrong with the video: skip the intro, finish loading, reveal the site
    const bail = () => { animDone = true; skipped = false; load(); const iv = window.setInterval(() => { if (assetsDone) { clearInterval(iv); leave(); } }, 250); timers.push(iv); };
    v.addEventListener("error", bail);
    script("/preloader/logo.js").catch(() => {});
    v.muted = true; v.preload = "auto"; v.src = VAR.src;
    v.play().catch(bail);
    // safety net: a very slow connection never traps the visitor behind the intro
    timers.push(window.setTimeout(() => { if (!assetsDone) { assetsDone = true; skipOn(!animDone); maybeFinish(); } }, 90000));

    return () => {
      dead = true; timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div id="sps-preloader" ref={root} role="status" aria-live="polite" aria-label="Loading Smart Prep Station">
      <video ref={video} muted playsInline preload="none" disablePictureInPicture />
      <button type="button" className="sps-pre-skip" ref={skipBtn}>Skip &rsaquo;</button>
    </div>
  );
}
