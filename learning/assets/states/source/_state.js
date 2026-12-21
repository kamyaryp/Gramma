// Shared by the Gramma state icons: 64 x 64 marks, built like an enamel pin: a 1px dark outline,
// a body in four tones lit from the top left, a white glint, and a soft shadow dropped down and right.
// Palettes are 5 steps: outline, shadow, body, lit, highlight.
import { fit, clamp, seg, ease, sparkle, WHITE, TAU } from "../../core/index.js";

export const ICON = { size: [64, 64], origin: [32, 32], fps: 30, loop: false, bg: "light" };
const LX = -0.6, LY = -0.8;          // light from the top left

// A polyline cut to fraction k of its length, as segments [x0, y0, x1, y1].
export function cut(pts, k = 1) {
  const out = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = L * clamp(k);
  if (left <= 0) return out;
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1e-6, u = Math.min(1, left / l);
    out.push([x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
    left -= l;
  }
  return out;
}
export const arcPts = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

function nearest(segs, x, y) {
  let best = Infinity, nx = 0, ny = 0;
  for (const [ax, ay, bx, by] of segs) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    const u = clamp(((x - ax) * dx + (y - ay) * dy) / L2), px = ax + dx * u, py = ay + dy * u, d = Math.hypot(x - px, y - py);
    if (d < best) { best = d; nx = (x - px) / (d || 1); ny = (y - py) / (d || 1); }
  }
  return [best, nx, ny];
}
function box(segs, pad) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [a, b, c, d] of segs) { x0 = Math.min(x0, a, c); y0 = Math.min(y0, b, d); x1 = Math.max(x1, a, c); y1 = Math.max(y1, b, d); }
  return [Math.max(-32, x0 - pad), Math.max(-32, y0 - pad), Math.min(31.9, x1 + pad), Math.min(31.9, y1 + pad)];
}

// Thick round strokes (several, unioned so joins have no seam), shaded like a rounded tube.
export function tubes(p, C, segs, w, { hot = false, shadow = true, mask } = {}) {
  if (!segs.length) return;
  const r = w / 2, [x0, y0, x1, y1] = box(segs, r + 3);
  if (shadow) p.each(x0, y0, x1, y1, (x, y) => { if (!(mask && mask(x - 1, y - 2)) && nearest(segs, x - 1, y - 2)[0] <= r + 1) p.blend(x, y, C[0], 0.16); });
  p.shade(x0, y0, x1, y1, (x, y) => {
    if (mask && mask(x, y)) return;
    const [d, nx, ny] = nearest(segs, x, y);
    if (d > r + 1) return;
    if (d > r) return C[0];
    if (hot) return WHITE;
    const e = d / r, l = -(nx * LX + ny * LY) * -1;   // > 0 on the lit side
    if (e > 0.62 && l > 0.2) return C[3];
    if (e > 0.55 && l < -0.25) return C[1];
    if (e > 0.18 && e < 0.5 && l > 0.45) return C[4];
    return C[2];
  });
}

// A filled shape given by an inside test, outlined, with a bevel: lit rim top left, shadow rim bottom right.
export function solid(p, C, inside, bb, { hot = false, shadow = true, face } = {}) {
  const [x0, y0, x1, y1] = [Math.max(-30, bb[0]), Math.max(-30, bb[1]), Math.min(29, bb[2]), Math.min(28, bb[3])];
  const near = (x, y) => inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1);
  if (shadow) p.each(x0 - 2, y0 - 2, x1 + 3, y1 + 4, (x, y) => { if (inside(x - 1, y - 2) || near(x - 1, y - 2)) p.blend(x, y, C[0], 0.16); });
  p.shade(x0 - 1.5, y0 - 1.5, x1 + 1.5, y1 + 1.5, (x, y) => {
    if (!inside(x, y)) return near(x, y) ? C[0] : undefined;
    if (hot) return WHITE;
    const lit = !inside(x - 2, y - 2) || !inside(x, y - 2), dark = !inside(x + 2, y + 2) || !inside(x, y + 2);
    if (face) { const f = face(x, y, lit || dark); if (f !== undefined) return f; }
    if (lit) return C[3];
    if (dark) return C[1];
    return C[2];
  });
}

// Screen to local coordinates for a shape turned by a about (cx, cy).
export const rot = (a, cx = 0, cy = 0) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => { const dx = x - cx, dy = y - cy; return [cx + dx * c + dy * s, cy - dx * s + dy * c]; }; };
export const rrect = (x0, y0, x1, y1, r) => (x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return Math.hypot(x - cx, y - cy) <= r;
};
export const inPoly = (pts) => (x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

// A page of the dictation notebook: ruled lines, the pink margin line, a folded corner, and rows already
// written in ink (write[k] is how much of row k is written, 0..1). keep(u, v) cuts it (a tear), in page space.
export function sheet(p, P, o) {
  const { x0 = -17, y0 = -25, x1 = 17, y1 = 22, a = 0, ox = 0, oy = 0, ear = 7, keep, rule, margin, write = [], ink } = o;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = rot(a, cx, cy), at = (x, y) => L(x - ox, y - oy);
  const body = rrect(x0, y0, x1, y1, 1.5);
  const inside = (x, y) => { const [u, v] = at(x, y); return body(u, v) && !(ear && u - (x1 - ear) > v - y0) && (!keep || keep(u, v)); };
  const r = Math.hypot(x1 - x0, y1 - y0) / 2 + 2;
  solid(p, P, inside, [cx + ox - r, cy + oy - r, cx + ox + r, cy + oy + r], {
    shadow: o.shadow !== false,
    face: (x, y, rim) => {
      const [u, v] = at(x, y);
      if (ear && u > x1 - ear && v < y0 + ear) return u < x1 - ear + 1 || v > y0 + ear - 1 ? P[0] : P[1];   // the folded corner
      if (rim) return;
      if (margin && Math.abs(u - (x0 + 7)) < 0.6) return margin;
      const k = Math.floor((v - y0 - 5) / 6), f = v - y0 - 5 - k * 6;
      if (k < 0 || v > y1 - 3) return;
      const w = write[k];
      if (w && ink && f > 2 && f < 4.2 && u > x0 + 10 && u < x0 + 10 + (x1 - x0 - 14) * w && Math.sin(u * 1.4 + k * 2) > -0.6) return ink;
      if (rule && f < 1 && u > x0 + 1.5 && u < x1 - 1.5) return rule;
    },
  });
}

// A pencil from the eraser end (ax, ay) to the point (bx, by): eraser, metal band, painted body,
// sharpened wood and the lead. K holds a palette for each: { eraser, metal, body, wood, lead }.
export function pencil(p, K, ax, ay, bx, by, w = 8, { shadow = true } = {}) {
  const L = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / L, ty = (by - ay) / L, nx = -ty, ny = tx;
  const h0 = w / 2, cone = 0.22 * L, er = 0.13 * L, fe = er + 0.08 * L, side = nx * LX + ny * LY > 0 ? 1 : -1;
  const at = (x, y) => { const dx = x - ax, dy = y - ay, t = dx * tx + dy * ty, n = dx * nx + dy * ny; return [t, n, t > L - cone ? (h0 * (L - t)) / cone : h0]; };
  const ins = (x, y) => { const [t, n, h] = at(x, y); if (t < 0 || t > L) return false; return t < h0 ? Math.hypot(t - h0, n) <= h0 : Math.abs(n) <= h; };
  const part = (t) => (t < er ? K.eraser : t < fe ? K.metal : t < L - cone ? K.body : t < L - cone * 0.32 ? K.wood : K.lead);
  const x0 = Math.min(ax, bx) - w, x1 = Math.max(ax, bx) + w, y0 = Math.min(ay, by) - w, y1 = Math.max(ay, by) + w;
  const near = (x, y) => ins(x - 1, y) || ins(x + 1, y) || ins(x, y - 1) || ins(x, y + 1);
  if (shadow) p.each(Math.max(-32, x0), Math.max(-32, y0), Math.min(31.9, x1 + 2), Math.min(31.9, y1 + 3), (x, y) => { if (ins(x - 1, y - 2) || near(x - 1, y - 2)) p.blend(x, y, K.body[0], 0.16); });
  p.shade(Math.max(-32, x0), Math.max(-32, y0), Math.min(31.9, x1), Math.min(31.9, y1), (x, y) => {
    const [t, n, h] = at(x, y);
    if (!ins(x, y)) return near(x, y) ? part(clamp(t, 0, L))[0] : undefined;
    const C = part(t), s = (side * n) / (h || 1);
    if (C === K.metal && (t - er) % 3 < 1) return C[1];
    if (C === K.body && Math.abs(Math.abs(s) - 0.34) < 0.12) return C[1];       // the facets of a six-sided pencil
    return s > 0.5 ? (C === K.lead ? C[2] : C[3]) : s < -0.45 ? C[1] : C[2];
  });
}

// Short ticks flicked out around a point: the click of something landing.
export function ticks(p, C, x, y, r, t, n = 4, a0 = -Math.PI / 4) {
  if (t <= 0 || t >= 1) return;
  const e = ease.outQuart(t), len = 5 * (1 - t);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * TAU) / n, c = Math.cos(a), s = Math.sin(a), d = r + 7 * e;
    if (len >= 1) p.line(x + c * d, y + s * d, x + c * (d + len), y + s * (d + len), t < 0.5 ? C[3] : C[2]);
  }
}
// A star glint that grows and shrinks.
export function glint(p, C, x, y, t, arm = 4) {
  if (t <= 0 || t >= 1) return;
  sparkle(p, x, y, arm * Math.sin(Math.PI * t), C[3], C[4], 0.2);
}

export { fit, clamp, seg, ease, WHITE, TAU };
