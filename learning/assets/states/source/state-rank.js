import { DITHER, DITHER_OPTS, dither, rect, poly, plate, extrude, move, glint, pulse, ease, seg } from "./_dither.js";

export const meta = { ...DITHER, name: "State: the ranking", desc: "Three piles of neutral notebooks, a winners' stand, and a large gold medal on its ribbon in front of them. Once a loop the piles settle in turn and the medal spins round and glints.",
  tags: ["ui", "icon", "state", "loading", "rank", "dither", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...DITHER_OPTS } };

// a pile of notebooks, each H high: its cover with a label on the spine, or the edges of its pages
const FLOOR = 21, H = 6.6;
const pile = (x0, x1, n, seed) => extrude(plate(rect(x0, FLOOR - n * H, x1, FLOOR, 1), { bevel: 0.8, more(u, v) {
  const y = FLOOR - v, k = Math.floor(y / H), f = y - k * H, c = (x0 + x1) / 2, a = Math.abs(u - c);
  if (f < 0.6) return { d: -0.75 };
  if ((k + seed) % 2) return { d: x1 - u < 1.4 ? 0 : f > 1.4 && f < H - 1.2 ? (Math.floor(f * 2) % 2 ? -0.3 : 0.05) : 0 };
  if (Math.abs(u - x0 - 2.6) < 0.3) return { d: -0.45 };                                                    // the hinge
  return { d: a < 3.6 && f > 1.6 && f < 5 ? (a > 3.1 || f < 2.1 || f > 4.5 ? -0.5 : f > 2.9 && f < 3.6 && a < 2.2 ? -0.5 : 0.2) : 0 };
} }), 2);
const PILES = [pile(-23.5, -8.4, 4, 1), pile(-7.6, 7.6, 6, 0), pile(8.4, 23.5, 3, 0)];
const MX = 1.2, MY = 5, R = 12.4;
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, spin = Math.PI * 2 * ease.inOutCubic(seg(w, 0.34, 0.72)), k = Math.max(0.1, Math.abs(Math.cos(spin)));
    const medal = extrude({ at(u, v) {
      const x = (u - MX) / k, y = v - MY, d = Math.hypot(x, y), a = Math.atan2(y, x);
      if (d > R + 0.35 * Math.cos(a * 28)) return;                                                            // a milled edge
      const lean = (m) => { const l = d || 1, n = [(x / l) * m, (y / l) * m, 1], h = Math.hypot(...n); return n.map((q) => q / h); };
      if (d > R - 1.7) return { n: lean(1.3), d: 0, lum: 0 };
      if (Math.abs(d - 8.9) < 0.45) return { n: [0, 0, 1], d: -0.5, lum: 0.3 + pulse(a / (2 * Math.PI) + 0.5, w * 2, 0.25) };
      if (Math.abs(d - 8.9) < 1) return { n: [0, 0, 1], d: -0.4, lum: 0 };
      const one = (x > -0.6 && x < 1.5 && Math.abs(y) < 4.8) || (Math.abs(y - 4.4) < 0.9 && x > -2.6 && x < 3.5) || (x <= 0 && x > -3 && Math.abs(y + 3 + (x + 1) * 0.75) < 1.1);
      return { n: one ? [0, 0, 1] : lean(-0.35 * (d / 9)), d: one ? 0.34 : -0.2, lum: 0 };
    } }, 2.6);
    const band = (s) => extrude(plate(poly([[MX + s * 0.6, -6.5], [MX + s * 7.6, -25], [MX + s * 14, -25], [MX + s * 6.6, -5]]), { bevel: 0.9, more: (u, v) => {
      const e = Math.abs((u - MX) * s - 4 + (v + 6) * 0.385);
      return { d: e < 0.4 ? -0.5 : e < 1 ? 0.12 : 0, lum: e < 0.4 ? pulse((v + 25) / 20, w * 2, 0.25) : 0 };
    } }), 1.4);
    const grow = (i) => -1.6 * Math.sin(Math.PI * seg(w, 0.02 + i * 0.05, 0.16 + i * 0.05));
    return [
      { ...move(PILES[0], 0, grow(1)), dim: true, z: 0 },
      { ...move(PILES[2], 0, grow(0)), dim: true, z: 0 },
      { ...move(PILES[1], 0, grow(2)), dim: true, z: 0 },
      { ...band(1), z: 3, from: 0.24 }, { ...band(-1), z: 3, from: 0.24 },
      { ...medal, main: true, z: 4 },
    ];
  }, (p, L, ti, T) => {
    for (const [x, y, t0] of [[13, -6, 0.72], [-11, 13, 0.79]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.2));
  }, { z: 1.12, x: 0, y: 1.2 });
}
