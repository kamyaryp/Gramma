import { ICON, stroke, glint, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: done", desc: "A tick is written in one stroke, flashes white as the pen lifts, and four glints pop around it; the tick stays.",
  tags: ["ui", "icon", "state", "done", "one-shot"], duration: 1.0, options: { palette: ["#0b3a20", "#16613a", "#1e7a46", "#3fa86b", "#bfe9cf"], seed: 1 } };

const PTS = [[-8, 0], [-3, 6], [9, -7]];
const STARS = [[10, -11, 0.44], [-11, -8, 0.5], [12, 5, 0.56], [-6, 11, 0.62]];

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  stroke(p, C, PTS, ease.outQuart(seg(t, 0.04, 0.4)), 3, t > 0.4 && t < 0.47);
  for (const [x, y, t0] of STARS) glint(p, C, x, y, seg(t, t0, t0 + 0.34), 3);
}
