import { DITHER, DITHER_OPTS, dither, poly, disc, plate, bar, extrude, turn, glint, pulse, clamp, seg, unit, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: course", desc: "A graduation cap: a gold board with a line of light let in round its rim and fine traces running to the button, over a ribbed neutral crown; the tassel swings and glints run off it.",
  tags: ["ui", "icon", "state", "course", "dither", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...DITHER_OPTS } };

const BX = 25, BY = 12.5, CY = -10;
const trace = (a, b, a0, a1, b0) => (Math.abs(b - b0) < 0.03 && a > a0 && a < a1) || Math.hypot(a - a0, b - b0) < 0.07;
const crown = { at(u, v) {
  const q = u / 14.5, drop = 6 * Math.sqrt(Math.max(0, 1 - q * q)), base = v - drop;
  if (Math.abs(q) > 1 || v < -8 || base > 12) return;
  const seam = Math.abs(((Math.asin(q) / Math.PI + 0.5) * 7) % 1 - 0.5);
  return { n: unit([q, 0.12, Math.sqrt(1 - q * q) + 0.1]), d: base > 11.3 ? -0.3 : base > 7 ? (base < 7.6 || Math.abs(base - 10.6) < 0.25 ? -0.45 : Math.abs(base - 9) < 0.7 && Math.floor((Math.asin(q) / Math.PI + 0.5) * 28) % 2 ? -0.3 : 0.14) : (seam < 0.05 ? -0.3 : 0) - 0.4 * clamp(1 - (v + 10 - BY * (1 - Math.abs(u) / BX) - 2) / 5), lum: 0 };
} };
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, sw = 0.22 * Math.sin(TAU * w + 1.2);
    const board = extrude({ at(u, v) {
      const a = u / BX + (v - CY) / BY, b = -u / BX + (v - CY) / BY, m = Math.max(Math.abs(a), Math.abs(b));
      if (m > 1) return;
      const n = [-0.25, -0.55, 0.8];
      if (m > 0.94) return { n: (Math.abs(a) > Math.abs(b) ? a : b) > 0 ? [0.1, 0.6, 0.7] : [-0.4, -0.7, 0.6], d: 0, lum: 0 };
      if (Math.abs(m - 0.8) < 0.025) return { n, d: -0.5, lum: 0.35 + pulse(Math.atan2(b, a) / TAU + 0.5, w * 2, 0.2) };
      if (Math.abs(m - 0.8) < 0.055) return { n, d: -0.35, lum: 0 };
      const line = trace(a, b, -0.6, -0.15, 0.3) || trace(b, a, -0.6, -0.15, 0.3) || trace(-a, b, -0.6, -0.15, -0.3) || trace(-b, a, -0.6, -0.15, -0.3) || trace(a, b, -0.45, -0.1, 0.12) || trace(b, a, -0.45, -0.1, 0.12);
      return { n, d: line ? -0.42 : 0, lum: 0 };
    } }, 3, { dx: 0, dy: 1, layered: (k) => (k === 1.5 ? 0.25 : 0) });
    const cord = bar([[0, CY], [17.5, -5.2], [17.5, 5]], 1.15, { bevel: 0.7, more: (q, s) => ({ d: Math.floor(s * 1.4) % 2 ? -0.3 : 0.1 }) });
    const tassel = { at(u, v) {
      const x = u - 17.5, y = v - 4, h = y < 3 ? 2 : 2 + (y - 3) * 0.14;
      if (y < 0 || Math.abs(x) > h || y > 13 + (Math.floor(x * 1.5 + 20) % 2) * 0.7) return;
      const n = unit([x / h, 0, 0.8]);
      return { n, d: y < 3 ? (Math.abs(y - 1.5) < 0.3 ? -0.45 : 0.15) : y < 3.6 ? -0.5 : Math.floor(x * 1.6 + 20) % 2 ? -0.25 : 0.1, lum: 0 };
    } };
    return [
      { ...crown, dim: true },
      { ...board, main: true },
      { ...turn(cord, sw * 0.5, 0, CY), z: 5, from: 0.45, at: (u, v) => (u < 16 ? cord.at(u, v) : turn(cord, sw, 17.5, -5).at(u, v)) },
      { ...turn(tassel, sw, 17.5, -5), z: 5, from: 0.5 },
      { ...extrude(plate(disc(0, CY, 2.9), { bevel: 1, more: (u, v, e) => (e > 1.9 ? { d: -0.3, lum: 0.7 } : { d: 0 }) }), 1.2), z: 6, from: 0.45 },
    ];
  }, (p, L, ti, T) => {
    glint(p, T, -15, -20, seg(L / 2.4, 0.3, 0.5));
    glint(p, T, 23, -15, seg(L / 2.4, 0.62, 0.8));
  }, { z: 1.05, x: 0, y: 2.2 });
}
