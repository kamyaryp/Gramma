import { DITHER, DITHER_OPTS, dither, rect, plate, extrude, move, glint, pulse, ease, seg, disc, both } from "./_dither.js";

export const meta = { ...DITHER, name: "State: the ranking", desc: "Three stacks of neutral notebooks, a winners' stand, with a gold medal over the tallest. Once a loop the stacks grow in turn from the floor and the medal lands, spins and glints.",
  tags: ["ui", "icon", "state", "loading", "rank", "dither", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...DITHER_OPTS } };

// a stack of notebooks: each 5 high, its cover, pages and a label on the spine
const FLOOR = 21;
const stack = (x0, x1, n, seed) => extrude(plate(rect(x0, FLOOR - n * 5.4, x1, FLOOR, 0.8), { bevel: 0.6, more(u, v) {
  const y = FLOOR - v, k = Math.floor(y / 5.4), f = y - k * 5.4, in0 = ((k * 7 + seed) % 3) * 0.7;
  if (f < 0.55) return { d: -0.7 };
  if (u - x0 < in0 || x1 - u < in0 * 0.6) return { d: -0.35 };
  if (f > 1.3 && f < 4.3 && (k + seed) % 2) return { d: Math.floor(f * 2) % 2 ? -0.22 : 0.05 };                // the edges of its pages
  const c = (x0 + x1) / 2 + (((k * 5 + seed) % 3) - 1) * 1.4;
  return { d: Math.abs(u - c) < 2.6 && f > 1.7 && f < 3.9 ? (f > 2.5 && f < 3.1 && Math.abs(u - c) < 1.7 ? -0.5 : 0.22) : -0.06 };
} }), 1.6);
const STACKS = [stack(-20.5, -7.2, 3, 1), stack(-6.6, 6.6, 5, 0), stack(7.2, 20.5, 2, 2)];
const MY = -15;
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, spin = Math.PI * 2 * ease.inOutCubic(seg(w, 0.34, 0.66)), k = Math.max(0.12, Math.abs(Math.cos(spin)));
    const hop = -3.4 * Math.sin(Math.PI * seg(w, 0.3, 0.7));
    const medal = extrude(plate((u, v) => { const x = u / k; return (8 - Math.hypot(x, v - MY)) * Math.min(1, 0.4 + k * 0.6); }, { bevel: 1.2, more(u, v) {
      const x = u / k, y = v - MY, d = Math.hypot(x, y);
      if (Math.abs(d - 5.8) < 0.45) return { d: -0.5, lum: 0.25 + pulse(Math.atan2(y, x) / (2 * Math.PI) + 0.5, w * 2, 0.25) };
      const one = (Math.abs(x) < 1 && Math.abs(y) < 3.2) || (Math.abs(y - 3) < 0.7 && Math.abs(x) < 2.2) || (x < 0 && x > -2.3 && Math.abs(y + 2.2 + (x + 1) * 0.8) < 0.8);
      return { d: one ? -0.55 : d < 5 ? 0.08 : 0 };
    } }), 2);
    const grow = (i) => { const c = seg(w, 0.02 + i * 0.05, 0.16 + i * 0.05); return 1.6 * Math.sin(Math.PI * c); };
    return [
      { ...move(STACKS[0], 0, -grow(1)), dim: true, z: 0 },
      { ...move(STACKS[2], 0, -grow(0)), dim: true, z: 0 },
      { ...move(STACKS[1], 0, -grow(2)), dim: true, z: 0 },
      { ...move(medal, 0, hop), main: true, z: 3 },
    ];
  }, (p, L, ti, T) => {
    for (const [x, y, t0] of [[9, -20, 0.68], [-9, -12, 0.75]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.2));
  }, { z: 1.12, x: 0, y: 0.6 });
}
