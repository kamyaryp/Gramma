import { HOLO, HOLO_OPTS, holo, pageShape, inPoly, glint, ease, seg, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: star", desc: "A hologram notebook page with a gold star on it; once a loop the star spins round and sparkles.",
  tags: ["ui", "icon", "state", "star", "hologram", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], page: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], ...HOLO_OPTS } };

const SX = 7, SY = -4;
const STAR = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 6 : 14; return [r * Math.cos(a), r * Math.sin(a)]; });
export function draw(p, t, o) {
  const pg = pageShape({ x0: -19, x1: 11 });
  holo(p, t, o, (L) => {
    const q = L / 2.4, sp = Math.cos(TAU * ease.inOutCubic(seg(q, 0.1, 0.45))), w = Math.max(0.12, Math.abs(sp));
    const star = inPoly(STAR);
    return [
      { ...pg, C: o.page, dim: true },
      { ins: (u, v) => star((u - SX) / w, v - SY), C: o.palette, from: 0.4 },
    ];
  }, (p, L, ti, T) => {
    for (const [x, y, t0] of [[23, -19, 0.42], [-8, 13, 0.5], [22, 8, 0.58]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.2), 3);
  });
}
