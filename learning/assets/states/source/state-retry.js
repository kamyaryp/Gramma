import { ICON, tubes, solid, cut, arcPts, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: try again", desc: "A circular arrow is drawn round from the top, its head snaps on, and the loop turns a little further. It stays.",
  tags: ["ui", "icon", "state", "retry", "one-shot"], duration: 1.1,
  options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], seed: 1 } };

const tri = (a, b, c) => (x, y) => {
  const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const spin = ease.outBack(seg(t, 0.52, 0.86), 2) * 0.35;
  const a0 = -Math.PI * 0.3 + spin, a1 = a0 + Math.PI * 1.55, R = 17;
  const hot = t > 0.52 && t < 0.58;
  tubes(p, C, cut(arcPts(0, 2, R, a0, a1, 32), ease.inOutQuad(seg(t, 0.04, 0.46))), 8, { hot });
  const s = ease.outBack(seg(t, 0.44, 0.56), 2.4);
  if (s <= 0) return;
  const ex = R * Math.cos(a1), ey = 2 + R * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
  const L = 13 * s, W = 11 * s;                                       // head along the tangent, clockwise
  const A = [ex + tx * L, ey + ty * L], B = [ex + nx * W - tx * 2, ey + ny * W - ty * 2], Cc = [ex - nx * W - tx * 2, ey - ny * W - ty * 2];
  const xs = [A[0], B[0], Cc[0]], ys = [A[1], B[1], Cc[1]];
  solid(p, C, tri(A, B, Cc), [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], { hot });
}
