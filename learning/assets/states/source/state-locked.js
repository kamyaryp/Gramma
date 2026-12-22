import { DITHER, DITHER_OPTS, dither, rrect, slab, tube, move } from "./_dither.js";

export const meta = { ...DITHER, name: "State: locked", desc: "A neutral notebook in dither held shut by a strap and an orange padlock with a round shackle. Now and then the lock is tried: it shakes and stays shut.",
  tags: ["ui", "icon", "state", "locked", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const bookDetail = (u, v) => (Math.abs(u + 11) < 0.7 ? -0.35 : v > -15 && v < -8 && u > -6 && u < 8 ? 0.18 : 0);
const BOOK = slab(rrect(-16, -21, 13, 19, 2), { bevel: 2, detail: bookDetail });
const STRAP = slab(rrect(-7, 8, 15, 14, 1), { bevel: 1 });
const SHACKLE = tube(Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 12; return [11 + 5 * Math.cos(a), 5 + 5 * Math.sin(a)]; }), 1.7);
const keyhole = (u, v) => (Math.hypot(u - 11, v - 10) < 1.6 || (Math.abs(u - 11) < 0.7 && v > 10 && v < 14) ? -0.6 : 0);
const LOCK = slab(rrect(3, 5, 19, 18, 2), { bevel: 3, detail: keyhole });
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const f = Math.round(L * 30), shake = f >= 40 && f < 48 ? (f % 2 ? 1 : -1) : 0, tug = f >= 40 && f < 44 ? -1 : 0;
    return [
      { ...BOOK, dim: true },
      { ...STRAP, dim: true },
      { ...move(SHACKLE, shake, tug) },
      { ...move(LOCK, shake, 0), main: true },
    ];
  }, null, { z: 1.15, x: -2, y: 1 });
}
