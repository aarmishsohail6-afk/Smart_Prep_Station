// Book close: the login page is split down the middle into two book pages.
// The left page swings over the spine onto the right page, then the closed
// book drifts away and fades, uncovering the page behind it.
let running = false;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const PAPER = "#f3ede3";
const BACK_FACE =
  "linear-gradient(to right,#baa88c 0%,#e8dfcc 5%,#fbf8f1 26%,#efe6d6 78%,#d8c3a3 100%)";

export function closeBookTo(stage: HTMLElement | null, navigate: () => void) {
  if (running) return; // plays once, even on double-click
  if (!stage || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    navigate();
    return;
  }
  running = true;

  const W = window.innerWidth;
  const H = window.innerHeight;
  const half = W / 2;
  const startPath = location.pathname;

  // A static copy of the page. Typed values live in properties, not attributes,
  // so copy them across or the fields would look empty in the snapshot.
  const snapshot = (): HTMLElement => {
    const copy = stage.cloneNode(true) as HTMLElement;
    const from = stage.querySelectorAll("input, textarea");
    copy.querySelectorAll("input, textarea").forEach((el, i) => {
      const src = from[i] as HTMLInputElement | undefined;
      if (src) (el as HTMLInputElement).setAttribute("value", src.value);
    });
    copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    copy.style.cssText += `;position:absolute;top:0;left:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none`;
    return copy;
  };

  // Next unloads this page's stylesheet once the route changes, so carry a copy
  // inside the overlay to keep the snapshot styled for the whole animation.
  const styles = Array.from(
    document.head.querySelectorAll<HTMLElement>('link[rel="stylesheet"], style')
  ).map((n) => n.cloneNode(true) as HTMLElement);

  const layer = document.createElement("div");
  layer.style.cssText = "position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden;opacity:0";

  // book = backdrop + both pages; fades away at the end
  const book = document.createElement("div");
  book.style.cssText = `position:absolute;inset:0;perspective:2400px;perspective-origin:50% 50%;will-change:transform,opacity;background:${PAPER}`;

  const rightPage = document.createElement("div");
  rightPage.style.cssText = `position:absolute;left:${half}px;top:0;width:${half}px;height:${H}px;overflow:hidden`;
  const rightSheet = snapshot();
  rightSheet.style.left = `${-half}px`;
  rightPage.appendChild(rightSheet);

  const cast = document.createElement("div"); // shadow the lifted page casts on the right page
  cast.style.cssText =
    "position:absolute;inset:0;opacity:0;background:linear-gradient(to right,rgba(42,36,31,.42),rgba(42,36,31,.12) 45%,transparent 80%)";
  rightPage.appendChild(cast);

  const leftPage = document.createElement("div");
  leftPage.style.cssText = `position:absolute;left:0;top:0;width:${half}px;height:${H}px;transform-origin:100% 50%;transform-style:preserve-3d;will-change:transform`;

  const front = document.createElement("div");
  front.style.cssText = "position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:-8px 5px 16px rgba(70,48,25,.3)";
  front.appendChild(snapshot());
  const shade = document.createElement("div"); // darkens the page as it turns edge-on
  shade.style.cssText = "position:absolute;inset:0;opacity:0;background:linear-gradient(to left,rgba(42,36,31,.5),rgba(42,36,31,.15))";
  front.appendChild(shade);

  const back = document.createElement("div");
  back.style.cssText = `position:absolute;inset:0;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:-8px 5px 16px rgba(70,48,25,.3);background:${BACK_FACE}`;

  leftPage.append(back, front);
  book.append(rightPage, leftPage);
  layer.append(...styles, book);
  document.body.appendChild(layer);

  const TURN = 1400; // page turn
  const FADE = 650; // closed book drifts off
  let t0 = 0;
  let phase: "turn" | "wait" | "fade" = "turn";
  let navigated = false;
  let doneAt = 0;

  const drawTurn = (p: number) => {
    const e = ease(p);
    leftPage.style.transform = `rotateY(${(e * 180).toFixed(2)}deg)`;
    const s = Math.sin(Math.PI * e);
    shade.style.opacity = String(s * 0.7);
    cast.style.opacity = String(Math.min(1, s * 1.1));
  };
  const drawFade = (p: number) => {
    const e = easeOut(p);
    book.style.opacity = String(1 - e);
    book.style.transform = `translateX(${(-half / 2) * e}px) scale(${1 - 0.08 * e})`;
  };

  const frame = (now: number) => {
    if (!t0) t0 = now;
    if (phase === "turn") {
      const p = Math.min(1, (now - t0) / TURN);
      drawTurn(p);
      if (p === 1) {
        phase = "wait";
        doneAt = now;
      }
    } else if (phase === "wait") {
      // hold the closed book until the next route is actually on screen (max 8s)
      if (location.pathname !== startPath || now - doneAt > 8000) {
        phase = "fade";
        t0 = now + 120;
      }
    } else {
      const p = Math.min(1, Math.max(0, (now - t0) / FADE));
      drawFade(p);
      if (p === 1) {
        layer.remove();
        running = false;
        return;
      }
    }
    requestAnimationFrame(frame);
  };

  const start = () => {
    layer.style.opacity = "1";
    if (!navigated) {
      navigated = true;
      navigate(); // load the next page underneath while the book closes
    }
    drawTurn(0);
    requestAnimationFrame(frame);
  };

  // Show the overlay only once its stylesheet copies are ready, so the swap is invisible
  const links = styles.filter((n) => n.tagName === "LINK") as HTMLLinkElement[];
  const pending = links.filter((l) => !l.sheet);
  if (!pending.length) {
    start();
  } else {
    let left = pending.length;
    const one = () => --left === 0 && go();
    let went = false;
    const go = () => { if (!went) { went = true; start(); } };
    pending.forEach((l) => { l.addEventListener("load", one); l.addEventListener("error", one); });
    setTimeout(go, 400);
  }
}
