import { ICON, tubes, pencil, cut, fit, seg, ease, clamp } from "./_state.js";
import { PAGE_OPTS, PEN, page } from "./_page.js";

export const meta = { ...ICON, name: "State: try again", desc: "The teacher's red cross is on the page; a pencil turns over and its eraser rubs the cross out in a few strokes, crumbs flicking off. The rubbed-out page stays.",
  tags: ["ui", "icon", "state", "retry", "eraser", "notebook", "one-shot"], duration: 1.3,
  options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...PAGE_OPTS, seed: 1 } };

const path = (k) => [-9 + 5 * Math.sin(k * Math.PI * 5), -8 + 14 * k];           // the eraser rubs back and forth down the cross's left side

export function draw(p, t, o) {
  const C = fit(o.palette, 5), s = ease.outBack(seg(t, 0, 0.24), 1.6);
  if (s <= 0) return;
  page(p, o, { a: -0.05, ox: -3, oy: 10 * (1 - s), write: [0.8, 0.9, 0.6, 0.85, 0.7, 0.9] });
  const k = seg(t, 0.34, 0.86), done = [];
  for (let i = 0; i <= 40 && i / 40 <= k; i++) done.push(path(i / 40));
  const mask = (x, y) => done.some(([ex, ey]) => Math.hypot(x - ex, y - ey) < 4.6);
  const X = ease.outQuart(seg(t, 0.06, 0.26));
  tubes(p, C, [...cut([[-11, -9], [7, 9]], X), ...cut([[7, -9], [-11, 9]], X)], 5, { mask: k > 0 ? mask : undefined });
  const in_ = ease.outBack(seg(t, 0.24, 0.36), 1.6);
  if (in_ <= 0) return;
  const [ex, ey] = path(k), up = 14 * (1 - in_);
  pencil(p, PEN, ex, ey - up, ex - 12, ey - 34 - up, 8);
  for (const [cx, cy] of [[-15, 6], [-13, 11], [-4, 13], [-16, -2]].slice(0, Math.floor(k * 5))) p.dot(cx, cy, PEN.eraser[1], 1);   // crumbs left on the page
  if (k > 0 && k < 1) for (let i = 0; i < 3; i++) {                                // crumbs off the eraser
    const q = (k * 23 + i * 0.37) % 1, a = Math.PI * (0.15 + 0.7 * ((i * 0.61 + Math.floor(k * 23) * 0.29) % 1));
    p.dot(Math.round(ex + Math.cos(a) * (4 + 9 * q)), Math.round(ey + 3 - Math.sin(a) * 6 * q + 10 * q * q), PEN.eraser[q < 0.5 ? 2 : 1], clamp(1.2 - q));
  }
}
