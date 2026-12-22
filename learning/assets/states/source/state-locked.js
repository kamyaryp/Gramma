import { DITHER, DITHER_OPTS, dither, rect, disc, poly, plate, bar, extrude, move, pulse, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: locked", desc: "A neutral notebook, hard cover, title plate and corner guards, held shut by a strap and an orange smart lock; a ring of light turns round its keyhole. Now and then the lock is tried: it shakes and stays shut.",
  tags: ["ui", "icon", "state", "locked", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const COVER = extrude(plate(rect(-16, -21, 13, 18, 2), { bevel: 1.1, more(u, v) {
  if (Math.abs(u + 10.5) < 0.35 || Math.abs(u + 9.3) < 0.25) return { d: -0.45 };                             // the hinge
  if (u < -10.5) return { d: Math.abs(((v + 60) % 6.5) - 3) < 0.4 ? -0.4 : Math.abs(((v + 60) % 6.5) - 3) < 1 ? 0.12 : 0 };
  const e = rect(-6, -16, 9, -7, 1)(u, v);                                                                    // the title plate
  if (e > 0) return { d: e < 0.5 ? -0.5 : v > -13.5 && v < -12.2 && u > -4 && u < 5 ? -0.5 : v > -11 && v < -10 && u > -4 && u < 1.5 ? -0.4 : v > -11 && v < -10 && u > 3 && u < 7 ? -0.3 : 0.12 };
  const c = Math.min(13 - u, 0) + 13 - u + Math.min(v + 21, 18 - v);                                          // the corner guards
  return { d: c < 6 ? 0.1 : c < 6.7 ? -0.45 : Math.abs(e + 2) < 0.2 && v < -5 ? -0.12 : 0 };
} }), 3, { layered: (k) => (k === 3 ? -0.15 : Math.round(k * 2) % 2 ? 0.35 : 0) });                          // the pages' edges
const STRAP = extrude(plate(rect(-16.5, 5, 13.5, 11, 0.5), { bevel: 0.7, more: (u, v) => ({ d: Math.abs(v - 8) < 0.3 ? -0.35 : Math.abs(Math.abs(v - 8) - 1.4) < 0.25 && Math.floor(u * 0.8 + 40) % 2 ? -0.3 : 0 }) }), 1);
const SHACKLE = extrude(bar([[3.5, 4], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 + i / 12); return [10 + 6.5 * Math.cos(a), -1 + 6.5 * Math.sin(a)]; }), [16.5, 4]], 2.2, { light: () => 0, joints: [0.1, 0.9] }), 1.5);
const KX = 10, KY = 11, BODY = poly([[1, 2], [19, 2], [21.5, 4.5], [21.5, 17.5], [19, 20], [1, 20], [-1.5, 17.5], [-1.5, 4.5]]);
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, f = Math.round(L * 30), shake = f >= 40 && f < 48 ? (f % 2 ? 0.8 : -0.8) : 0, tug = f >= 40 && f < 45 ? -1 : 0;
    const lock = extrude(plate(BODY, { bevel: 1.7, more(u, v, e) {
      const r = Math.hypot(u - KX, v - KY), a = Math.atan2(v - KY, u - KX) / TAU + 0.5;
      if (r < 1.7 || (Math.abs(u - KX) < 0.35 + (v - KY) * 0.14 && v > KY && v < KY + 4)) return { d: -0.95 };   // the keyhole
      if (Math.abs(r - 5.4) < 0.55) return { d: -0.5, lum: 0.3 + Math.max(pulse(a, w * 2, 0.2), pulse(a, w * 2 + 0.5, 0.2)) };
      if (Math.abs(r - 5.4) < 1.1) return { d: -0.4 };
      if (Math.hypot(Math.abs(u - KX) - 8.3, Math.abs(v - KY) - 6) < 0.8) return { d: Math.abs(u - KX - v + KY) % 28 < 0.3 ? -0.2 : -0.6 };   // screws
      if (r > 6.5 && Math.abs(v - KY) < 0.3) return { d: -0.35 };
      return { d: r < 4.8 ? 0.1 : 0 };
    } }), 2.5);
    return [
      { ...COVER, dim: true },
      { ...STRAP, dim: true },
      { ...move(SHACKLE, shake, tug), z: 5, from: 0.3 },
      { ...move(lock, shake, 0), z: 5, main: true },
    ];
  }, null, { z: 1.09, x: -2.8, y: 0 });
}
