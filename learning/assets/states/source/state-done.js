import { DITHER, DITHER_OPTS, dither, page, tube, glint, seg, ease } from "./_dither.js";

export const meta = { ...DITHER, name: "State: done", desc: "A written neutral notebook page in dither with the teacher's green tick across it, a round tube of light; the tick is written in after the page and glints.",
  tags: ["ui", "icon", "state", "done", "dither", "loop"], options: { palette: ["#0b3a20", "#16613a", "#1e7a46", "#3fa86b", "#bfe9cf"], ...DITHER_OPTS } };

const TICK = [[-12, 2], [-3, 11], [17, -12]];
export function draw(p, t, o) {
  const pg = page();
  dither(p, t, o, (L, ti) => [
    { ...pg, dim: true },
    { ...tube(TICK, 4.4, ease.outQuart(seg(ti, 0.3, 0.7))), main: true },
  ], (p, L, ti, T) => {
    for (const [x, y, t0] of [[19, -19, 0.2], [-20, -5, 0.6]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.18), 3);
  }, { z: 1.15, x: -2.5, y: 1 });
}
