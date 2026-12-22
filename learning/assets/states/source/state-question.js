import { DITHER, DITHER_OPTS, dither, page, bar, plate, disc, extrude, move, pulse, ease, seg } from "./_dither.js";

export const meta = { ...DITHER, name: "State: question", desc: "A handed-in neutral notebook page with a big orange question mark over it, a machined bar with light running through it down to its round foot. The mark hops once a loop.",
  tags: ["ui", "icon", "state", "question", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const HOOK = [...Array.from({ length: 22 }, (_, i) => { const a = Math.PI * (1.02 + 1.4 * (i / 21)); return [1.5 + 8.6 * Math.cos(a), -7.5 + 8.6 * Math.sin(a)]; }), [2.2, 3], [2, 7.5]];
export function draw(p, t, o) {
  dither(p, t, o, (L, ti) => {
    const w = L / 2.4, hop = -2.5 * Math.sin(Math.PI * seg(w, 0.08, 0.28)), beat = pulse(0, (w * 2 + 0.02) % 1, 0.14);
    return [
      page({ write: [0.7, 1, 0.4, 0.9, 0.6, 0.8] }),
      { ...move(extrude(bar(HOOK, 4, { k: ease.outQuart(seg(ti, 0.3, 0.66)), joints: [0.1, 0.8], light: (q) => 0.4 + pulse(q, (w * 2) % 1, 0.2) }), 2.3), 0, hop), z: 5, main: true },
      { ...move(extrude(plate(disc(2, 14.3, 3.9), { bevel: 1.3, more: (u, v, e) => (e > 2.6 ? { d: -0.4, lum: 0.45 + beat } : e > 2.1 ? { d: -0.4 } : { d: 0 }) }), 2.3), 0, hop), z: 5, from: 0.55 },
    ];
  }, null, { z: 1.12, x: -0.5, y: 0.2 });
}
