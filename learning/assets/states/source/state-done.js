import { ICON, tubes, cut, glint, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: done", desc: "A tick is written in one stroke, flashes white as the pen lifts and settles with a small bounce; four glints pop around it. The tick stays.",
  tags: ["ui", "icon", "state", "done", "one-shot"], duration: 1.1, options: { palette: ["#0b3a20", "#16613a", "#1e7a46", "#3fa86b", "#bfe9cf"], seed: 1 } };

const PTS = [[-17, 1], [-6, 13], [18, -13]];
const STARS = [[19, -22, 0.42], [-21, -14, 0.48], [22, 9, 0.54], [-12, 22, 0.6]];

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const k = ease.outQuart(seg(t, 0.04, 0.38)), pop = Math.sin(seg(t, 0.38, 0.52) * Math.PI) * 1.5;
  const pts = PTS.map(([x, y]) => [x * (1 + pop / 30), y * (1 + pop / 30) - pop]);
  tubes(p, C, cut(pts, k), 9, { hot: t > 0.38 && t < 0.44 });
  for (const [x, y, t0] of STARS) glint(p, C, x, y, seg(t, t0, t0 + 0.34), 4);
}
