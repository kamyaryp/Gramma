import { HOLO, HOLO_OPTS, holo, inPoly, stroke, rrect, turn, glint, seg, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: course", desc: "A hologram graduation cap: the board turns to and fro with the projector, the orange tassel swings, a gold glint runs off it.",
  tags: ["ui", "icon", "state", "course", "hologram", "loop"], options: { palette: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], tassel: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], glint: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...HOLO_OPTS } };

const BOARD = [[0, -20], [25, -10], [0, 0], [-25, -10]];
const CAP = [[-14, -5], [14, -5], [14, 7], [0, 12], [-14, 7]];
export function draw(p, t, o) {
  holo(p, t, o, (L) => {
    const sw = 0.25 * Math.sin(TAU * (L / 2.4) + 1.2);
    const cord = turn(stroke([[0, -10], [17, -5], [17, 4]], 1.4), sw, 17, -5);
    const tassel = turn(rrect(14.5, 4, 19.5, 13, 1.5), sw, 17, -5);
    return [
      { ins: inPoly(CAP), detail: (u, v) => (Math.abs(v - 3) < 0.6 ? 1 : 0), C: o.palette, dim: true },
      { ins: inPoly(BOARD), detail: (u, v) => (Math.abs(Math.abs(u) * 0.4 + v + 10) < 0.5 && Math.abs(u) > 4 ? 1 : 0), C: o.palette, main: true },
      { ins: cord, C: o.tassel, from: 0.5 },
      { ins: (u, v) => Math.hypot(u, v + 10) < 2, C: o.tassel, from: 0.5 },
      { ins: tassel, C: o.tassel, from: 0.55 },
    ];
  }, (p, L, ti, T) => {
    glint(p, T, -14, -16, seg(L / 2.4, 0.3, 0.5), 3);
    glint(p, T, 22, -14, seg(L / 2.4, 0.62, 0.8), 3);
  });
}
