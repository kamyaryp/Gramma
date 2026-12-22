import { DITHER, DITHER_OPTS, dither, inPoly, facet, slab, tube, rrect, turn, glint, seg, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: course", desc: "A graduation cap in dither, its board and tassel gold and its crown neutral: the board's top catches the light, the crown curves round below it, the tassel swings and a glint runs off it.",
  tags: ["ui", "icon", "state", "course", "dither", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...DITHER_OPTS } };

const BOARD = [[0, -23], [25, -10], [0, 3], [-25, -10]], EDGE = [[-25, -10], [0, 3], [25, -10], [25, -8], [0, 5], [-25, -8]];
const CROWN = inPoly([[-14, -4], [14, -4], [14, 12], [0, 18], [-14, 12]]);
const crown = { ins: CROWN, normal: (u) => [u / 17, 0.25, Math.sqrt(Math.max(0.05, 1 - (u / 17) ** 2))] };
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const sw = 0.25 * Math.sin(TAU * (L / 2.4) + 1.2);
    return [
      { ...crown, dim: true },
      { ...facet(inPoly(EDGE), [0.1, 0.6, 0.8]), dim: true },
      { ...facet(inPoly(BOARD), [-0.25, -0.55, 0.8]), main: true },
      { ...turn(tube([[0, -10], [17, -5], [17, 5]], 1.3), sw, 17, -5), from: 0.45 },
      { ...turn(slab(rrect(14.5, 5, 19.5, 15, 1.5), { bevel: 2 }), sw, 17, -5), from: 0.5 },
      { ...tube([[0, -10], [0, -10.1]], 2.2), from: 0.45 },
    ];
  }, (p, L, ti, T) => {
    glint(p, T, -15, -20, seg(L / 2.4, 0.3, 0.5), 3);
    glint(p, T, 23, -15, seg(L / 2.4, 0.62, 0.8), 3);
  }, { z: 1.07, x: 0, y: 2.5 });
}
