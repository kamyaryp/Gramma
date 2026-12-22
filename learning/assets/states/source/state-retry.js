import { DITHER, DITHER_OPTS, dither, page, bar, pencil, pulse, seg, ease, rand, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: retry", desc: "A neutral notebook page with a small grey cross on it and a red pencil beside it, point up; the pencil comes over, eraser down, scrubs the cross until it crumbles away and moves off, then the cross comes back.",
  tags: ["ui", "icon", "state", "retry", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

// the cross is small, grey and low on the page; the pencil stands steeper than its arms, so the two never merge
const X0 = -8, Y0 = 10, ARM = 5.2;
const A = bar([[X0 - ARM, Y0 - ARM], [X0 + ARM, Y0 + ARM]], 1.9), B = bar([[X0 + ARM, Y0 - ARM], [X0 - ARM, Y0 + ARM]], 1.9);
const CROSS = { at: (u, v) => A.at(u, v) ?? B.at(u, v) };
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const q = L / 2.4, over = ease.inOutCubic(seg(q, 0.06, 0.18)) * (1 - ease.inOutCubic(seg(q, 0.62, 0.76)));
    const rub = q > 0.18 && q < 0.62 ? 3 * Math.sin((TAU * 3 * (q - 0.18)) / 0.44) : 0;
    const out = q < 0.8 ? seg(q, 0.2, 0.58) * 1.01 : 1 - seg(q, 0.8, 0.94), gone = (u, v) => rand(9, Math.floor(u), Math.floor(v)) < out;
    const x = 5.5 - 11 * over + rub, y = 10 + over;
    return [
      page({ x0: -20, x1: 10, write: [1, 0.6, 0.9, 0.7, 0, 0], code: false }),
      { ...CROSS, hide: gone, neutral: true, from: 0.2 },
      ...pencil(x, y, x + 15, y - 35, 4.9, (s) => 0.4 + pulse(s, q * 2, 0.25)),
    ];
  }, null, { z: 1.07, x: -0.5, y: 2 });
}
