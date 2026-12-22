import { DITHER, DITHER_OPTS, dither, page, extrude, glint, ease, seg, pulse, unit, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: star", desc: "A neutral notebook page with a cut gold star on it: two tiers of facets with a line of light let in between them. Once a loop the star spins round, its facets catching the light, and sparkles.",
  tags: ["ui", "icon", "state", "star", "dither", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...DITHER_OPTS } };

const SX = 7, SY = -2, RO = 17, RI = 7.6;
const V = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? RI : RO; return [r * Math.cos(a), r * Math.sin(a)]; });
// the facet a point is on is the triangle centre, vertex i, vertex i + 1; k is how far out it is, 1 on the edge
function star(u, v, w) {
  const a = Math.atan2(v, u), f = (((a + Math.PI / 2 + TAU) % TAU) / (Math.PI / 5)) % 10, i = Math.floor(f), [x0, y0] = V[i], [x1, y1] = V[(i + 1) % 10];
  const ex = y1 - y0, ey = x0 - x1, l = Math.hypot(ex, ey), nx = ex / l, ny = ey / l, k = (u * nx + v * ny) / (x0 * nx + y0 * ny);
  if (k > 1) return;
  const lean = (m, z) => unit([nx * m, ny * m, z]), ridge = Math.min(f - i, i + 1 - f) * Math.hypot(u, v) * 0.63;
  if (k > 0.93) return { n: lean(1.3, 0.6), d: 0, lum: 0 };
  if (k > 0.6 && k < 0.66) return { n: [0, 0, 1], d: -0.5, lum: 0.35 + pulse(a / TAU + 0.5, w * 2, 0.3) };
  if (k > 0.56 && k < 0.7) return { n: [0, 0, 1], d: -0.4, lum: 0 };
  if (k < 0.56) return { n: lean(0.55, 0.85), d: ridge < 0.25 ? 0.3 : 0, lum: 0 };
  return { n: lean(0.9, 0.6), d: ridge < 0.25 ? 0.25 : 0, lum: 0 };
}
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const q = L / 2.4, sp = TAU * ease.inOutCubic(seg(q, 0.1, 0.45)), c = Math.cos(sp), s = Math.sin(sp), w = Math.max(0.1, Math.abs(c));
    return [
      page({ x0: -19, x1: 11, code: false }),
      { ...extrude({ at(u, v) { const f = star((u - SX) / w, v - SY, q); if (!f) return; const [x, y, z] = f.n, X = x * Math.sign(c || 1); return { ...f, n: [X * c + z * s * 0.6, y, Math.abs(-X * s + z * c)] }; } }, 2.5), main: true },
    ];
  }, (p, L, ti, T) => {
    for (const [x, y, t0] of [[24, -18, 0.42], [-9, 14, 0.5], [22, 12, 0.58]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.2));
  }, { z: 1.12, x: -1.5, y: 0.5 });
}
