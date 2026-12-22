import { DITHER, DITHER_OPTS, dither, page, slab, tube, move, turn, and, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: error", desc: "A neutral notebook page in dither torn in two, a round red crack between the halves. The halves drift apart and back.",
  tags: ["ui", "icon", "state", "error", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

const TEAR = [[-17, 2], [-11, -2], [-6, 3], [-1, -1], [4, 4], [9, 0], [13, 3], [17, -1]];
const below = (u, v) => { for (let i = 1; i < TEAR.length; i++) { const [x0, y0] = TEAR[i - 1], [x1, y1] = TEAR[i]; if (u <= x1 || i === TEAR.length - 1) return v > y0 + ((y1 - y0) * (u - x0)) / (x1 - x0 || 1); } return false; };
export function draw(p, t, o) {
  const pg = page();
  const topP = slab(and(pg.ins, (u, v) => !below(u, v)), { detail: pg.detail }), botP = slab(and(pg.ins, below), { detail: pg.detail });
  dither(p, t, o, (L) => {
    const gap = 1.6 + Math.sin(TAU * (L / 2.4)) * 0.9;
    return [
      { ...turn(move(topP, -gap * 0.6, -gap), -0.07), dim: true },
      { ...turn(move(botP, gap * 0.6, gap), 0.08), dim: true },
      { ...tube(TEAR.map(([x, y]) => [x * 1.1, y]), 1.6), main: true },
    ];
  }, null, { z: 1.03, x: 0, y: 0.5 });
}
