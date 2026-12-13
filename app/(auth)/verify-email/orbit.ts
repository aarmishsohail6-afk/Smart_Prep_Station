// OTP orbit: the six tiles gather onto a dotted ring, turn around its hub
// while the code is checked, then collapse (correct) or return (wrong).

const RADIUS = 72;
const SCALE = 0.5; // taller tiles need to shrink more to sit evenly on the ring
// Six points along the tick, matching the SVG path in the page
const TICK = [[-44, 2], [-29, 17], [-14, 32], [6, 11.3], [26, -9.3], [46, -30]];

export function startOrbit(row: HTMLDivElement | null) {
  const slots = row ? Array.from(row.querySelectorAll("input")) : [];
  if (!row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { settle: async (_ok: boolean) => {} };
  }

  row.classList.remove("ok");
  row.classList.add("orbiting");

  const hubX = row.clientWidth / 2;
  const hubY = row.clientHeight / 2;

  const paths = slots.map((slot, i) => {
    // Move the origin to the hub so a plain rotate() draws an exact circle
    const cx = slot.offsetLeft + slot.offsetWidth / 2;
    const cy = slot.offsetTop + slot.offsetHeight / 2;
    slot.style.transformOrigin = `${hubX - slot.offsetLeft}px ${hubY - slot.offsetTop}px`;
    const angle = ((i * 60 - 150) * Math.PI) / 180;
    // scale() also works around the hub, so cancel its pull on each tile
    const place = (rx: number, ry: number, k: number) =>
      `translate(${rx - k * (cx - hubX)}px, ${ry - k * (cy - hubY)}px) scale(${k})`;
    const rx = RADIUS * Math.cos(angle);
    const ry = RADIUS * Math.sin(angle);
    const at = (deg: number) => `rotate(${deg}deg) ${place(rx, ry, SCALE)}`;
    const [tx, ty] = TICK[i];
    return { slot, at, tick: `rotate(0deg) ${place(tx, ty, 0.14)}` };
  });

  const gather = paths.map(({ slot, at }) =>
    slot.animate([{ transform: "rotate(0deg) translate(0px, 0px) scale(1)" }, { transform: at(0) }], {
      duration: 420,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    })
  );

  let spins: Animation[] = [];
  const spin = setTimeout(() => {
    spins = paths.map(({ slot, at }) =>
      slot.animate([{ transform: at(0) }, { transform: at(360) }], {
        duration: 900,
        easing: "cubic-bezier(0.6, 0, 0.2, 1)", // wind up, brake
        iterations: Infinity,
      })
    );
  }, 420);
  // Always show at least one full turn, even on a fast response
  const minimum = new Promise((res) => setTimeout(res, 420 + 900));

  return {
    settle: async (ok: boolean) => {
      await minimum;
      clearTimeout(spin);
      spins.forEach((a) => a.cancel());
      row.classList.add(ok ? "ok" : "bad");

      const end = paths.map(({ slot, at, tick }) =>
        slot.animate(
          ok
            ? [
                { transform: at(0) },
                {
                  transform: tick,
                  background: "#111",
                  borderColor: "#111",
                  color: "transparent",
                  borderRadius: "50%",
                },
              ]
            : [{ transform: at(0) }, { transform: "rotate(0deg) translate(0px, 0px) scale(1)" }],
          { duration: ok ? 650 : 420, easing: "cubic-bezier(0.6, 0, 0.2, 1)", fill: "forwards" }
        )
      );
      await Promise.all(end.map((a) => a.finished));
      row.classList.remove("orbiting");

      if (ok) {
        // The dots melt into the stroke as it draws
        slots.forEach((s) =>
          s.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 350,
            delay: 250,
            fill: "forwards",
          })
        );
      }

      if (!ok) {
        [...gather, ...end].forEach((a) => a.cancel());
        slots.forEach((s) => (s.style.transformOrigin = ""));
      }
    },
  };
}
