import { DITHER, DITHER_OPTS, dither, plate, rect, disc, extrude, both, move, seg, ease, rand } from "./_dither.js";

export const meta = { ...DITHER, name: "State: preparing a test", desc: "An orange clipboard with a neutral test sheet: its four questions, each with an orange marker, slide off to the left and four new ones slide in from the right.",
  tags: ["ui", "icon", "state", "loading", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const PAPER = rect(-13.6, -16.5, 13.6, 18.6, 0.6), ROWS = [-9.2, -2.4, 4.4, 11.2], INNER = rect(-13, -16, 13, 18, 0);
const strip = (k) => extrude(plate(rect(-11.4, -2.4, 11.4, 2.4, 1), { bevel: 0.6, more: (u, v) => {
  if (u > -5 && u < 9.6 && v > -1.3 && v < -0.1 && u < [8.5, 5.5, 9.5, 6.5][k] && rand(7, k, Math.floor((u + 5) / 1.5)) > 0.2) return { d: -0.5 };   // the question
  if (u > -5 && u < [2, 4, 0.5, 3][k] && v > 0.7 && v < 1.4) return { d: -0.28 };
} }), 1.2);
const marker = extrude(plate(both(disc(-8.2, 0, 1.75), (u, v) => Math.hypot(u + 8.2, v) - 0.6), { bevel: 0.6 }), 0.8);
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const f = L / 2.4;
    const at = (k) => { const come = seg(f, 0.42 + 0.08 * k, 0.68 + 0.08 * k); return come > 0 ? 27 * (1 - ease.outQuart(come)) : -27 * seg(f, 0.06 + 0.06 * k, 0.24 + 0.06 * k) ** 2.4; };
    const hide = (u, v) => INNER(u, v) < 0;                                                      // they slide under the sheet's edge
    return [
      { ...extrude(plate(rect(-17, -19.5, 17, 21.5, 2.2), { bevel: 1.2 }), 2.4), main: true, from: 0.04 },
      { ...extrude(plate(PAPER, { bevel: 0.5, more: (u, v) => ({ d: ROWS.some((r) => Math.abs(v - r - 3.4) < 0.25) && Math.abs(u) < 11.4 ? -0.16 : 0 }) }), 1), dim: true },
      ...ROWS.map((r, k) => ({ ...move(strip(k), at(k), r), neutral: true, hide, z: 2, from: 0.2 + 0.06 * k })),
      ...ROWS.map((r, k) => ({ ...move(marker, at(k), r), hide, z: 2, from: 0.2 + 0.06 * k })),
      { ...extrude(plate(rect(-7.4, -23, 7.4, -14.6, 1.4), { bevel: 1, more: (u, v) => {                                                                   // the clip
        const h = Math.hypot(u, v + 20.2);
        return h < 1.2 ? { d: -0.85 } : h < 1.9 ? { d: 0.2 } : Math.abs(v + 17.2) < 0.35 && Math.abs(u) < 5.6 ? { d: -0.45 } : { d: 0 };
      } }), 1.8), neutral: true, z: 5, from: 0.3 },
    ];
  }, undefined, { z: 1.04, x: 0, y: 0.6 });
}
