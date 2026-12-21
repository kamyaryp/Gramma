import { ICON, tubes, cut, glint, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: unsure", desc: "A question mark is written in one curl, its dot taps down, and it rocks once as if thinking. It stays.",
  tags: ["ui", "icon", "state", "unsure", "question", "one-shot"], duration: 1.25,
  options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const q = seg(t, 0.62, 1.05), rock = Math.sin(q * Math.PI * 2) * (1 - q) * 0.16;
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * 1.05 + (i / 16) * Math.PI * 1.4; pts.push([11 * Math.cos(a), -11 + 11 * Math.sin(a)]); }
  pts.push([1, 3], [1, 8]);
  const rot = ([x, y]) => [x * Math.cos(rock) - (y - 22) * Math.sin(rock), 22 + x * Math.sin(rock) + (y - 22) * Math.cos(rock)];
  const hot = t > 0.56 && t < 0.62;
  tubes(p, C, cut(pts.map(rot), ease.inOutQuad(seg(t, 0.04, 0.46))), 9, { hot });
  const dot = ease.outBack(seg(t, 0.5, 0.6), 2.4);
  if (dot > 0) { const [x, y] = rot([1, 20 - 6 * (1 - dot)]); tubes(p, C, [[x, y - 0.01, x, y]], 10, { hot }); }
  glint(p, C, 19, -20, seg(t, 0.62, 0.98), 4);
}
