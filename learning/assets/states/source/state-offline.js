import { DITHER, DITHER_OPTS, dither, page, bar, plate, disc, extrude, move, chips, pulse, clamp, rand, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: offline", desc: "A neutral notebook page with a big signal on it, a red source and three arcs of light, broken across: the far side has slipped, gone grey and is coming apart. Pings leave the source and die at the break.",
  tags: ["ui", "icon", "state", "offline", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

const CX = 0, CY = 13, R = [10, 18, 26], RAD = Math.PI / 180;
const arc = (r, a0, a1, opts) => bar(Array.from({ length: 25 }, (_, i) => { const a = (-90 + a0 + ((a1 - a0) * i) / 24) * RAD; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }), 2.1, { bevel: 0.6, ...opts });
const DEAD = R.map((r) => move(extrude(arc(r, 19, 45, { joints: [0.5] }), 1.2), 1.6, 1.4));
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, ping = (i) => pulse(0, (w * 2 - 0.12 - i * 0.17) % 1, 0.17), cut = w > 0.52 && w < 0.56;
    const drift = 0.6 * Math.sin(TAU * w), src = ping(-0.4);
    const spark = Array.from({ length: 9 }, (_, i) => { const a = (-90 + 11 + 4 * Math.sin(i * 2.4)) * RAD, r = 6 + i * 2.6, s = Math.sin(TAU * (w + i / 9)); return [CX + r * Math.cos(a) + s, CY + r * Math.sin(a) + s * 0.6, 0.35 + 0.3 * rand(4, i)]; });
    return [
      page({ write: [0.5, 0, 0, 0, 0, 0], code: false }),
      ...DEAD.map((P, i) => ({ ...move(P, drift * 0.6, drift * 0.4), neutral: true, z: 3, from: 0.3 + i * 0.05, hide: (u, v) => rand(7, Math.floor(u / 1.2), Math.floor(v / 1.2)) < clamp((u - 9 - i * 4) / 12) * 0.7 })),
      ...R.map((r, i) => ({ ...extrude(arc(r, -45, 8, { light: (q) => (cut ? 0.1 : 0.3 + ping(i) * (1.1 - q * 0.4)) }), 1.3), z: 5, main: i === 1, from: 0.2 + i * 0.08 })),
      { ...extrude(plate(disc(CX, CY, 4), { bevel: 1.3, more: (u, v, e) => (e > 2.7 ? { d: -0.4, lum: 0.5 + src * 0.6 } : e > 2.2 ? { d: -0.4 } : { d: 0 }) }), 1.6), z: 5, from: 0.2 },
      { ...chips(spark), z: 5, from: 0.45 },
    ];
  }, null, { z: 1.13, x: 0, y: 0.5 });
}
