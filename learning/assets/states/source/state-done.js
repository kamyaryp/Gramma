import { DITHER, DITHER_OPTS, dither, page, bar, extrude, pulse, glint, seg, ease } from "./_dither.js";

export const meta = { ...DITHER, name: "State: done", desc: "A neutral notebook page with the teacher's green tick across it, a machined bar with light running down its groove; the tick is written in after the page, a line of light reads down the page, and the tick glints.",
  tags: ["ui", "icon", "state", "done", "dither", "loop"], options: { palette: ["#0b3a20", "#16613a", "#1e7a46", "#3fa86b", "#bfe9cf"], ...DITHER_OPTS } };

const TICK = [[-13, 1], [-3, 11], [17, -12]];
export function draw(p, t, o) {
  dither(p, t, o, (L, ti) => [
    page({ scan: seg(L / 2.4, 0.05, 0.6) < 1 && L > 0.12 ? seg(L / 2.4, 0.05, 0.6) : -1 }),
    { ...extrude(bar(TICK, 4.7, { k: ease.outQuart(seg(ti, 0.3, 0.7)), joints: [0.13, 0.86], light: (q) => 0.45 + pulse(q, L / 2.4, 0.22) }), 2.5), main: true },
  ], (p, L, ti, T) => {
    for (const [x, y, t0] of [[18, -20, 0.2], [-20, -7, 0.6]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.18));
  }, { z: 1.12, x: -2, y: 0.5 });
}
