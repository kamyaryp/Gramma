import { DITHER, DITHER_OPTS, dither, inPoly, facet, tube, move, or, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: offline", desc: "A neutral paper plane in dither, its two wings turned to and from the light; its dashed flight path runs back to a round red cross where the line was cut. The dashes march, the cross blinks.",
  tags: ["ui", "icon", "state", "offline", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

const NEAR = [[22, -16], [-10, -10], [3, -3]], FAR = [[22, -16], [3, -3], [1, 6]];
const PATH = Array.from({ length: 13 }, (_, i) => { const k = i / 12; return [-22 + 24 * k, 18 - 20 * k + 6 * Math.sin(Math.PI * k)]; });
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const lift = Math.sin(TAU * (L / 2.4) * 2) * 1.2, march = Math.floor(L * 10) % 3;
    const dash = PATH.slice(0, -1).map((a, i) => ((i + march) % 3 === 2 || i < 4 ? null : tube([a, PATH[i + 1]], 1.1))).filter(Boolean);
    const on = !(L > 1.3 && L < 1.5);
    return [
      { ins: or(...dash.map((d) => d.ins)), normal: (u, v) => (dash.find((d) => d.ins(u, v)) ?? dash[0]).normal(u, v), dim: true, from: 0.25 },
      { ...move(facet(inPoly(FAR), [0.45, 0.55, 0.7]), 0, lift), neutral: true },
      { ...move(facet(inPoly(NEAR), [-0.35, -0.55, 0.75]), 0, lift), neutral: true },
      on ? { ...tube([[-19, 4], [-11, 12]], 2.3), ins: or(tube([[-19, 4], [-11, 12]], 2.3).ins, tube([[-11, 4], [-19, 12]], 2.3).ins), normal: (u, v) => (tube([[-19, 4], [-11, 12]], 2.3).ins(u, v) ? tube([[-19, 4], [-11, 12]], 2.3) : tube([[-11, 4], [-19, 12]], 2.3)).normal(u, v), main: true }
         : { ins: () => false, normal: () => [0, 0, 1], main: true },
    ];
  }, null, { z: 1.2, x: 0, y: -1 });
}
