import { HOLO, HOLO_OPTS, holo, pageShape, stroke, turn, move, and, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: error", desc: "A hologram of a notebook page torn in two, a red crack of light between the halves. The halves drift apart and back.",
  tags: ["ui", "icon", "state", "error", "hologram", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], page: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], ...HOLO_OPTS } };

// the tear: a jagged line across the page, a little below the middle
const TEAR = [[-17, 2], [-11, -2], [-6, 3], [-1, -1], [4, 4], [9, 0], [13, 3], [17, -1]];
const below = (u, v) => { for (let i = 1; i < TEAR.length; i++) { const [x0, y0] = TEAR[i - 1], [x1, y1] = TEAR[i]; if (u <= x1 || i === TEAR.length - 1) return v > y0 + ((y1 - y0) * (u - x0)) / (x1 - x0 || 1); } return false; };
export function draw(p, t, o) {
  const pg = pageShape();
  holo(p, t, o, (L) => {
    const gap = 1.5 + Math.sin(TAU * (L / 2.4)) * 0.8;
    const top = turn(move(and(pg.ins, (u, v) => !below(u, v)), -gap * 0.6, -gap), -0.07), bot = turn(move(and(pg.ins, below), gap * 0.6, gap), 0.08);
    const topD = turn(move(pg.detail, -gap * 0.6, -gap), -0.07), botD = turn(move(pg.detail, gap * 0.6, gap), 0.08);
    return [
      { ins: top, detail: topD, C: o.page, dim: true },
      { ins: bot, detail: botD, C: o.page, dim: true },
      { ins: stroke(TEAR.map(([x, y]) => [x * 1.1, y]), 1.2), C: o.palette, from: 0.45 },
    ];
  });
}
