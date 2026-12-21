import { HOLO, HOLO_OPTS, holo, pageShape, stroke, glint, seg, ease } from "./_holo.js";

export const meta = { ...HOLO, name: "State: done", desc: "A hologram of a written notebook page with the teacher's green tick across it. The tick is written in after the page; it shines once a loop.",
  tags: ["ui", "icon", "state", "done", "hologram", "loop"], options: { palette: ["#0b3a20", "#16613a", "#1e7a46", "#3fa86b", "#bfe9cf"], ...HOLO_OPTS } };

const TICK = [[-11, 3], [-3, 11], [17, -12]];
export function draw(p, t, o) {
  const pg = pageShape();
  holo(p, t, o, (L, ti) => [
    { ...pg, C: o.palette, dim: true },
    { ins: stroke(TICK, 3.6, ease.outQuart(seg(ti, 0.5, 0.78))), C: o.palette, from: 0.5 },
  ], (p, L, ti, T) => {
    for (const [x, y, t0] of [[20, -18, 0.15], [-19, -4, 0.55]]) glint(p, T, x, y, seg(L / 2.4, t0, t0 + 0.18), 3);
  });
}
