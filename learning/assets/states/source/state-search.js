import { DITHER, DITHER_OPTS, dither, page, plate, bar, extrude, move, pulse, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: no match", desc: "A neutral notebook page and an orange magnifier: a machined ring with a light turning in it and a ribbed handle. It glides round over the rows, looking, and finds nothing.",
  tags: ["ui", "icon", "state", "search", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const R = 9.4, r = 2.3, HX = 6.6;
const ring = (w) => extrude(plate((u, v) => r - Math.abs(Math.hypot(u, v) - R), { bevel: 0.8, more(u, v) {
  const d = Math.abs(Math.hypot(u, v) - R), a = Math.atan2(v, u) / TAU + 0.5;
  if (d < 0.5) return { d: -0.5, lum: 0.15 + Math.max(pulse(a, w * 2, 0.2), pulse(a, w * 2 + 0.5, 0.2)) };
  return { d: d < 1 ? -0.4 : 0 };
} }), 1.6);
const handle = extrude(bar([[HX + 1.2, HX + 1.2], [18, 18]], 2.9, { more: (q) => (q < 0.2 ? { d: 0.2 } : q < 0.26 ? { d: -0.5 } : Math.floor(q * 26) % 3 === 0 ? { d: -0.4 } : undefined) }), 1.8);
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, x = -1 + 4.6 * Math.cos(TAU * w), y = -3 + 5 * Math.sin(TAU * w);
    return [
      page({ x0: -19, x1: 11, write: [0.9, 0.5, 0.8, 0.4, 0.7, 0.3], code: false }),
      { ...move(handle, x, y), z: 5, from: 0.3 },
      { ...move(ring(w), x, y), z: 5, main: true },
    ];
  }, null, { z: 1.08, x: 0, y: 0 });
}
