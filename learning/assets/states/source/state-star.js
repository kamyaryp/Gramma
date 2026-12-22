import { DITHER, DITHER_OPTS, dither, page, inPoly, glint, ease, seg, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: star", desc: "A neutral notebook page in dither with a faceted gold star on it; once a loop the star spins round, its facets catching the light, and sparkles.",
  tags: ["ui", "icon", "state", "star", "dither", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...DITHER_OPTS } };

const SX = 7, SY = -3, RO = 15, RI = 6.5;
const V = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? RI : RO; return [r * Math.cos(a), r * Math.sin(a)]; });
// the facet a point is on: the triangle centre, vertex i, vertex i + 1; its normal leans out toward that edge's middle
const INSIDE = inPoly(V);
function star(u, v) {
  const a = Math.atan2(v, u), i = Math.floor(((a + Math.PI / 2 + TAU) % TAU) / (Math.PI / 5)) % 10, [x0, y0] = V[i], [x1, y1] = V[(i + 1) % 10];
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(mx, my) || 1;
  return [INSIDE(u, v), [(mx / l) * 0.8, (my / l) * 0.8, 0.6]];
}
export function draw(p, t, o) {
  const pg = page({ x0: -19, x1: 11 });
  dither(p, t, o, (L) => {
    const sp = TAU * ease.inOutCubic(seg(L / 2.4, 0.1, 0.45)), c = Math.cos(sp), s = Math.sin(sp), w = Math.max(0.1, Math.abs(c));
    const at = (u, v) => star((u - SX) / w, v - SY);
    return [
      { ...pg, dim: true },
      { ins: (u, v) => at(u, v)[0], normal: (u, v) => { const [x, y, z] = at(u, v)[1], X = x * Math.sign(c || 1); return [X * c + z * s * 0.6, y, Math.abs(-X * s + z * c)]; }, main: true },
    ];
  }, (p, L, ti, T) => {
    for (const [x, y, t0] of [[24, -18, 0.42], [-9, 14, 0.5], [22, 10, 0.58]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.2), 3);
  }, { z: 1.15, x: -0.5, y: 1 });
}
