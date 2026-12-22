import { DITHER, DITHER_OPTS, dither, page, plate, extrude, turn, bar, chips, pulse, rand, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: error", desc: "A neutral notebook page broken in two down the middle: the rows by the break slip sideways, chips come loose, and a red fracture of light runs down between the halves, which drift apart and back.",
  tags: ["ui", "icon", "state", "error", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

// the fracture, top to bottom, and where it is at height v
const TEAR = [[4.5, -25], [-1.5, -14], [4, -10.5], [-3.5, 0], [3, 4], [-3.5, 13], [1, 16], [-2.5, 23]];
const tearAt = (v) => { let i = 1; while (i < TEAR.length - 1 && v > TEAR[i][1]) i++; const [x0, y0] = TEAR[i - 1], [x1, y1] = TEAR[i]; return x0 + ((x1 - x0) * (v - y0)) / (y1 - y0); };
const pg = page({ write: [0.9, 0.7, 1, 0.8, 0.9, 0.6] });
const half = (left) => extrude(plate((u, v) => Math.min(pg.sheet(u, v), (left ? tearAt(v) - u : u - tearAt(v)) * 0.8), { bevel: 0.9, more: pg.more }), 1.5);
const LEFT = half(true), RIGHT = half(false);
// rows by the fracture slip sideways, further now and then
const slip = (P, amt, step) => ({ ...P, at(u, v) { const k = Math.floor(v / 1.5), near = Math.max(0, 1 - Math.abs(u - tearAt(v)) / 9); return P.at(u - Math.round(near * near * (rand(5, k, step) - 0.5) * amt), v); } });
const LOOSE = [[8, -23.5, 1], [-6, 23, 1.1], [-3, -23.5, 0.7], [5, 22.5, 0.7], [-19, -6, 0.7], [20, 9, 0.8]], HOT = [[-5.5, -8, 0.7], [7, -5, 0.7], [-7, 6.5, 0.6], [6.5, 11, 0.8]];
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, gap = 2 + Math.sin(TAU * w) * 0.9, burst = (w > 0.3 && w < 0.38) || (w > 0.72 && w < 0.78), step = burst ? Math.floor(L * 15) : 0, amt = burst ? 12 : 4;
    const fly = (list, k) => chips(list.map(([x, y, r], i) => [x + Math.sin(TAU * (w + i / 5)) * k, y + Math.cos(TAU * (w + i / 7)) * k, r]));
    return [
      { ...LEFT, at: (u, v) => turn(slip(LEFT, amt, step), -0.05).at(u + gap, v - 0.6), dim: true },
      { ...RIGHT, at: (u, v) => turn(slip(RIGHT, amt, step), 0.05).at(u - gap, v + 0.6), dim: true },
      { ...fly(LOOSE, 0.9), neutral: true, from: 0.25 },
      { ...extrude(bar(TEAR, 1.45, { bevel: 0.45, light: (q) => 0.5 + pulse(q, w * 2, 0.15) - (burst && rand(2, step, Math.floor(q * 9)) > 0.6 ? 0.8 : 0) }), 1), main: true },
      { ...fly(HOT, 1.2), from: 0.45 },
    ];
  }, null, { z: 1.04, x: 0, y: 0.3 });
}
