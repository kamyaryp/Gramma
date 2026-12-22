import { DITHER, DITHER_OPTS, dither, page, tube, pencil, or, seg, ease, rand, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: retry", desc: "A neutral notebook page in dither with a small neutral cross on it and a red pencil beside it, point up; the pencil comes over, eraser down, scrubs the cross until it crumbles away and moves off, then the cross comes back.",
  tags: ["ui", "icon", "state", "retry", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

// the cross is small, grey and low on the page; the pencil stands steeper than its arms, so the two never merge
const X0 = -8, Y0 = 9, ARM = 4.5;
const A = tube([[X0 - ARM, Y0 - ARM], [X0 + ARM, Y0 + ARM]], 1.9), B = tube([[X0 + ARM, Y0 - ARM], [X0 - ARM, Y0 + ARM]], 1.9);
const CROSS = { ins: or(A.ins, B.ins), normal: (u, v) => (A.ins(u, v) ? A : B).normal(u, v) };
export function draw(p, t, o) {
  const pg = page({ x0: -20, x1: 10, write: [1, 0.6, 0.9, 0, 0] });
  dither(p, t, o, (L) => {
    const q = L / 2.4, over = ease.inOutCubic(seg(q, 0.06, 0.18)) * (1 - ease.inOutCubic(seg(q, 0.62, 0.76)));
    const rub = q > 0.18 && q < 0.62 ? 3 * Math.sin((TAU * 3 * (q - 0.18)) / 0.44) : 0;
    const out = q < 0.8 ? seg(q, 0.2, 0.58) * 1.01 : 1 - seg(q, 0.8, 0.94), gone = (u, v) => rand(9, Math.floor(u * 0.5), Math.floor(v * 0.5)) < out;
    const x = 5 - 10 * over + rub, y = 9 + over;
    return [
      { ...pg, dim: true },
      { ...CROSS, hide: gone, neutral: true, from: 0.2 },
      ...pencil(x, y, x + 15, y - 34, 4.4),
    ];
  }, null, { z: 1.08, x: -0.5, y: 2.5 });
}
