// Shared by the Gramma state icons: 32 x 32 marks drawn like a pen stroke on paper.
// Palettes are 5 steps: outline, shadow, body, lit core, highlight.
import { fit, clamp, seg, ease, sparkle, WHITE } from "../../core/index.js";

export const ICON = { size: [32, 32], origin: [16, 16], fps: 24, loop: false, bg: "light" };

// A polyline stroke drawn to fraction k of its length: dark outline, body, a lit core along the middle.
// Several strokes as one mark: every outline first, then every body, so crossings have no seam.
export function strokes(p, C, list, w = 3, hot = false) {
  const all = list.map(([pts, k]) => cut(pts, k));
  for (const parts of all) for (const s of parts) p.beam(...s, w + 2, C[0]);
  for (const parts of all) for (const s of parts) p.beam(...s, w, hot ? WHITE : (u, v) => (v < 0.4 ? C[3] : C[2]));
}

function cut(pts, k) {
  const parts = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = L * clamp(k);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0), u = Math.min(1, left / l);
    parts.push([x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
    left -= l;
  }
  return parts;
}

export function stroke(p, C, pts, k = 1, w = 3, hot = false) {
  const parts = cut(pts, k);
  for (const s of parts) p.beam(...s, w + 2, C[0]);
  for (const s of parts) p.beam(...s, w, hot ? WHITE : (u, v) => (v < 0.4 ? C[3] : C[2]));
  return parts.length ? parts[parts.length - 1].slice(2) : null;   // the pen's tip
}

// Short ticks flicked out around a point: the "click" of a stamp landing.
export function ticks(p, C, x, y, r, t, n = 4, a0 = -Math.PI / 4) {
  if (t <= 0 || t >= 1) return;
  const e = ease.outQuart(t), len = 3 * (1 - t);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * Math.PI * 2) / n, c = Math.cos(a), s = Math.sin(a), d = r + 4 * e;
    if (len >= 1) p.line(x + c * d, y + s * d, x + c * (d + len), y + s * (d + len), t < 0.5 ? C[3] : C[2]);
  }
}

// A star glint that grows and shrinks over its life.
export function glint(p, C, x, y, t, arm = 3) {
  if (t <= 0 || t >= 1) return;
  sparkle(p, x, y, Math.min(2, arm * Math.sin(Math.PI * t)), C[3], C[4], 0.25);
}

export { fit, clamp, seg, ease, WHITE };
