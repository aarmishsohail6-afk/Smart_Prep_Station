/** A copy of the book flies in an arc to the bag icon, then the bag bumps. */
export function flyToBag(src: string, from: DOMRect) {
  if (typeof document === "undefined") return;
  const bag = document.querySelector<HTMLElement>('[aria-label^="Open bag"]');
  if (!bag || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = bag.getBoundingClientRect();
  const el = document.createElement("div");
  el.style.cssText = `position:fixed;z-index:10000;pointer-events:none;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;background:url("${src}") center/contain no-repeat;filter:drop-shadow(0 16px 14px rgba(70,48,25,.4));transform-origin:50% 50%`;
  document.body.appendChild(el);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.06, 26 / Math.max(from.width, from.height));
  const anim = el.animate(
    [
      { transform: "translate(0,0) scale(.9) rotate(0deg)", opacity: 1, offset: 0 },
      { transform: `translate(${dx * 0.3}px,${dy * 0.3 - 120}px) scale(.55) rotate(-10deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px,${dy}px) scale(${end}) rotate(8deg)`, opacity: 0.85, offset: 1 },
    ],
    { duration: 950, easing: "cubic-bezier(0.6, 0, 0.2, 1)", fill: "forwards" }
  );
  anim.onfinish = () => {
    el.remove();
    bag.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(.95)" }, { transform: "scale(1)" }],
      { duration: 520, easing: "cubic-bezier(.3,1.5,.5,1)" }
    );
  };
}
