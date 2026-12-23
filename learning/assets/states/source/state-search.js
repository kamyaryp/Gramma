import { DITHER, DITHER_OPTS, dither, page, plate, disc, bar, extrude, move, pulse, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: no match", desc: "A neutral notebook page and an orange magnifier: a machined ring with a light turning in it and a ribbed handle. In its glass the rows stand twice as large. It glides round over them, looking, and finds nothing.",
  tags: ["ui", "icon", "state", "search", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const R = 9.4, r = 2.3, HX = 6.6;
const ring = (w) => extrude(plate((u, v) => r - Math.abs(Math.hypot(u, v) - R), { bevel: 0.8, more(u, v) {
  const d = Math.abs(Math.hypot(u, v) - R), a = Math.atan2(v, u) / TAU + 0.5;
  if (d < 0.5) return { d: -0.5, lum: 0.15 + Math.max(pulse(a, w * 2, 0.2), pulse(a, w * 2 + 0.5, 0.2)) };
  return { d: d < 1 ? -0.4 : 0 };
} }), 1.6);
// the glass: the rows under it, twice as large, with a slant of light across it
const glass = (x, y, w) => plate(disc(0, 0, R - r + 0.4), { bevel: 0.6, slope: -0.8, more(u, v) {
  const row = ((((v + y) * 0.5 + 60) % 4.6) + 4.6) % 4.6, word = Math.floor(((u + x) * 0.5 + 60) / 1.5), shine = u + v * 0.7;
  if (Math.abs(shine + 5) < 1.1 || Math.abs(shine + 2.6) < 0.45) return { d: 0.3, lum: 0.5 };
  if (row > 0.4 && row < 1.6) return { d: word % 4 ? -0.55 : 0 };
  return { d: row > 2.6 && row < 3 ? -0.2 : 0.05 };
} });
const handle = extrude(bar([[HX + 1.2, HX + 1.2], [18, 18]], 2.9, { more: (q) => (q < 0.2 ? { d: 0.2 } : q < 0.26 ? { d: -0.5 } : Math.floor(q * 26) % 3 === 0 ? { d: -0.4 } : undefined) }), 1.8);
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, x = -1 + 4.6 * Math.cos(TAU * w), y = -3 + 5 * Math.sin(TAU * w);
    return [
      page({ x0: -19, x1: 11, write: [0.9, 0.5, 0.8, 0.4, 0.7, 0.3], code: false }),
      { ...move(glass(x, y, w), x, y), z: 4, neutral: true, from: 0.3 },
      { ...move(handle, x, y), z: 5, from: 0.3 },
      { ...move(ring(w), x, y), z: 5, main: true },
    ];
  }, null, { z: 1.08, x: 0, y: 0 });
}
