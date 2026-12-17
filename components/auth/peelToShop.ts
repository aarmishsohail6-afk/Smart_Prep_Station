import { peelTo } from "@/app/(auth)/verify-email/peel";

/** Freezes the current page on screen, navigates underneath it, and peels it
 *  away (same corner peel as verify -> login) once the new page has loaded. */
export function peelToLoadedPage(stage: HTMLElement | null, navigate: () => void) {
  if (!stage) return navigate();

  const cover = document.createElement("div");
  cover.className = "shop-bookshop";
  cover.setAttribute("aria-hidden", "true");
  cover.style.cssText = "position:fixed;inset:0;z-index:9998;overflow:hidden;background:#f3ede3";
  cover.appendChild(stage.cloneNode(true));
  document.body.appendChild(cover);
  cover.scrollTop = window.scrollY;

  const startPath = location.pathname;
  const started = performance.now();
  navigate();

  const reveal = async () => {
    const images = Array.from(document.images).filter((img) => {
      if (cover.contains(img)) return false;
      const r = img.getBoundingClientRect();
      return r.width > 0 && r.top < window.innerHeight && r.bottom > 0;
    });
    const ready = Promise.all([
      document.fonts.ready,
      ...images.map((img) => img.decode().catch(() => {})),
    ]);
    await Promise.race([ready, new Promise((r) => setTimeout(r, 6000))]);
    // let the new page paint before the peel starts
    setTimeout(() => {
      peelTo(cover, () => cover.remove(), 1500, true);
    }, 150);
  };

  const waitForPage = () => {
    const arrived = location.pathname !== startPath;
    if (!arrived && performance.now() - started < 10000) return setTimeout(waitForPage, 50);
    requestAnimationFrame(() => requestAnimationFrame(reveal));
  };
  waitForPage();
}
