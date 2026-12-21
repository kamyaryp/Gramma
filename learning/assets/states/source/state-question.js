import { ICON, tubes, cut, glint, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS, page } from "./_page.js";

export const meta = { ...ICON, name: "State: unsure", desc: "The handed-in page settles and a question mark is written on it in orange pen; the dot taps down and the page rocks once. It stays.",
  tags: ["ui", "icon", "state", "unsure", "notebook", "one-shot"], duration: 1.25, options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...PAGE_OPTS, seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), s = ease.outBack(seg(t, 0, 0.26), 1.6);
  if (s <= 0) return;
  const q = seg(t, 0.7, 1.08), rock = Math.sin(q * Math.PI * 2) * (1 - q) * 0.08;
  page(p, o, { a: 0.06 + rock, oy: 10 * (1 - s), write: [0.9, 0.7, 0.8, 0.95, 0.5, 0.75] });
  const pts = [];
  for (let i = 0; i <= 14; i++) { const a = Math.PI * 1.05 + (i / 14) * Math.PI * 1.4; pts.push([1 + 8 * Math.cos(a), -7 + 8 * Math.sin(a)]); }
  pts.push([2, 4], [2, 7]);
  const hot = t > 0.62 && t < 0.68;
  tubes(p, C, cut(pts, ease.inOutQuad(seg(t, 0.28, 0.58))), 7, { hot });
  const dot = ease.outBack(seg(t, 0.58, 0.68), 2.4);
  if (dot > 0) tubes(p, C, [[2, 15 - 5 * (1 - dot), 2, 15.01 - 5 * (1 - dot)]], 8, { hot });
  glint(p, C, 21, -20, seg(t, 0.68, 0.98), 4);
}
