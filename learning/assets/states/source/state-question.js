import { ICON, stroke, glint, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: unsure", desc: "A question mark is written in one curl, its dot taps down, and it rocks once as if thinking; it stays.",
  tags: ["ui", "icon", "state", "unsure", "question", "one-shot"], duration: 1.2,
  options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const rock = Math.sin(seg(t, 0.62, 1.05) * Math.PI * 2) * (1 - seg(t, 0.62, 1.05)) * 0.18;
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI * 1.05 + (i / 10) * Math.PI * 1.35; pts.push([5.5 * Math.cos(a), -6 + 5.5 * Math.sin(a)]); }
  pts.push([0.5, 1], [0.5, 3.5]);
  const rot = pts.map(([x, y]) => [x * Math.cos(rock) - (y - 10) * Math.sin(rock), 10 + x * Math.sin(rock) + (y - 10) * Math.cos(rock)]);
  stroke(p, C, rot, ease.inOutQuad ? ease.inOutQuad(seg(t, 0.04, 0.46)) : seg(t, 0.04, 0.46), 3, t > 0.56 && t < 0.62);
  const dot = ease.outBack(seg(t, 0.5, 0.6), 2.4);
  if (dot > 0) {
    const y = 9.5 - 3 * (1 - dot), x = 0.5 + rock * -1;
    p.circle(x, y, 2.6, C[0]); p.circle(x, y, 1.7, t > 0.56 && t < 0.62 ? C[4] : C[2]); p.px(Math.floor(x) - 1, Math.floor(y) - 1, C[3]);
  }
  glint(p, C, 10, -10, seg(t, 0.62, 0.98), 2);
}
