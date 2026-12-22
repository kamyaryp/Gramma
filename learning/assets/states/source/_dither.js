// Shared by the Gramma state icons: 64 x 64 dither objects. Each icon is a few solid parts (a page, a tick, a lock)
// shaded as 3D volumes and printed in ordered (Bayer) dither, light from the top left. Half of it is neutral (the
// paper, in the app's warm grey: o.neutral) and half coloured (what the state is about: o.palette), four tones each:
// no outlines, the lit side flat and pale, the shadow side breaking up into dots, and a halo of sparse dots
// falling away around the shape, heavier on the shadow side. Parts in front cast a shadow on the parts behind.
//
// Time: an icon is a seamless loop of LOOP seconds. With o.intro it draws the INTRO instead: the parts dissolve in
// through the dither matrix, the main one a beat after the rest, and the intro's last frame is the loop's first.
// In the loop the light swings to and fro, so the dither moves across the volumes, the halo shimmers, the object
// bobs a pixel, and each icon plays its own small act. o.mode is "dark" or "light" (the theme it sits on).
import { fit, clamp, seg, ease, lerp, rand, sparkle, scale, TAU } from "../../core/index.js";

export const INTRO = 0.8, LOOP = 2.4;
export const DITHER = { size: [64, 64], origin: [32, 32], fps: 30, loop: true, bg: "dark", duration: LOOP };
export const DITHER_OPTS = { mode: "dark", intro: 0, seed: 1, neutral: ["#050505", "#6b665e", "#8f8a81", "#b8b2a7", "#d6d1c8"] };

// ---- the dither matrices: 4 x 4 for tones, 8 x 8 for the halo and the dissolve ----
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const b4 = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const B2 = [0, 2, 3, 1];
export const b8 = (x, y) => (4 * B4[(y & 3) * 4 + (x & 3)] + B2[((y >> 2) & 1) * 2 + ((x >> 2) & 1)] + 0.5) / 64;

// ---- shapes, in the part's own flat space (u right, v down, about -24..24) ----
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
export const and = (...fs) => (x, y) => fs.every((f) => f(x, y));
export const or = (...fs) => (x, y) => fs.some((f) => f(x, y));
const unit = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const UP = [0, 0, 1];
const never = () => false;

// A solid part: { ins(u, v), normal(u, v) -> [x, y, z] facing out of the screen, detail?(u, v) -> shade offset }.
// A flat slab whose edges are bevelled over `bevel` units; curl bends its face a little so light falls across it.
export function slab(ins, { bevel = 2, curl = 0.008, tilt = [0, 0], detail } = {}) {
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.71, 0.71], [-0.71, 0.71], [0.71, -0.71], [-0.71, -0.71]];
  return {
    ins, detail,
    normal(u, v) {
      let ox = 0, oy = 0;
      for (const [cx, cy] of D8) for (let s = 1; s <= bevel; s++) if (!ins(u + cx * s, v + cy * s)) { const w = (bevel - s + 1) / bevel; ox += cx * w; oy += cy * w; break; }
      const fx = tilt[0] + u * curl, fy = tilt[1] + v * curl, m = Math.min(1, Math.hypot(ox, oy));
      if (!m) return unit([fx, fy, 1]);
      const l = Math.hypot(ox, oy);
      return unit([fx + (ox / l) * m * 1.4, fy + (oy / l) * m * 1.4, 1]);
    },
  };
}
// A flat face with one normal (a facet of a plane, a star, a cap).
export const facet = (ins, n, detail) => { const N = unit(n); return { ins, detail, normal: () => N }; };
export const ball = (cx, cy, r) => ({
  ins: (u, v) => Math.hypot(u - cx, v - cy) <= r,
  normal: (u, v) => { const x = (u - cx) / r, y = (v - cy) / r; return [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))]; },
});
// A round tube along a polyline, cut to fraction k of its length.
export function tube(pts, r, k = 1) {
  const segs = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = L * clamp(k);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1e-6, a = Math.min(1, left / l);
    segs.push([x0, y0, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a]);
    left -= l;
  }
  if (!segs.length) return { ins: never, normal: () => UP };
  const near = (u, v) => {
    let best = Infinity, ox = 0, oy = 0;
    for (const [ax, ay, bx, by] of segs) {
      const dx = bx - ax, dy = by - ay, a = clamp(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1e-9));
      const px = u - ax - dx * a, py = v - ay - dy * a, d = Math.hypot(px, py);
      if (d < best) { best = d; ox = px; oy = py; }
    }
    return [best, ox, oy];
  };
  return {
    ins: (u, v) => near(u, v)[0] <= r,
    normal: (u, v) => { const [d, ox, oy] = near(u, v), q = Math.min(1, d / r); return [ox / r, oy / r, Math.sqrt(1 - q * q)]; },
  };
}
// A pencil from (ax, ay) to its point (bx, by): a round body that tapers to the point over the last `tip` of it.
// It comes in three parts: the eraser with its metal ring and the sharpened wood with the lead are neutral, the
// painted body between them is coloured (main).
const band = (t) => (t < 0.12 ? 0.12 : t < 0.2 ? (Math.floor(t * 60) % 2 ? 0.25 : -0.3) : t < 0.76 ? 0 : t < 0.91 ? 0.25 : -0.6);
export function pencil(ax, ay, bx, by, r) {
  const part = (t0, t1, more) => ({ ...shaft(ax, ay, bx, by, r, t0, t1), z: 9, from: 0.3, ...more });
  return [part(-0.02, 0.2, { neutral: true }), part(0.2, 0.76, { main: true }), part(0.76, 1, { neutral: true })];
}
function shaft(ax, ay, bx, by, r, t0, t1, tip = 0.24) {
  const L = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / L, ty = (by - ay) / L;
  const at = (u, v) => { const du = u - ax, dv = v - ay, t = (du * tx + dv * ty) / L, n = -du * ty + dv * tx; return [t, n, t > 1 - tip ? (r * (1 - t)) / tip : r]; };
  return {
    ins: (u, v) => { const [t, n, rr] = at(u, v); return t >= t0 && (t < t1 || (t1 === 1 && t === 1)) && Math.abs(n) <= rr + 0.3; },
    normal: (u, v) => { const [, n, rr] = at(u, v), q = clamp(n / (rr + 0.3), -1, 1); return unit([-ty * q, tx * q, Math.sqrt(1 - q * q) + 0.15]); },
    detail: (u, v) => band(at(u, v)[0]),
  };
}
// Move or turn a part, its light and detail with it.
export const move = (P, dx, dy) => ({ ...P, ins: (u, v) => P.ins(u - dx, v - dy), normal: (u, v) => P.normal(u - dx, v - dy), detail: P.detail && ((u, v) => P.detail(u - dx, v - dy)), hide: P.hide && ((u, v) => P.hide(u - dx, v - dy)) });
export function turn(P, a, cx = 0, cy = 0) {
  const c = Math.cos(a), s = Math.sin(a), back = (u, v) => { const dx = u - cx, dy = v - cy; return [cx + dx * c + dy * s, cy - dx * s + dy * c]; };
  return {
    ...P,
    ins: (u, v) => P.ins(...back(u, v)),
    normal: (u, v) => { const [x, y, z] = P.normal(...back(u, v)); return [x * c - y * s, x * s + y * c, z]; },
    detail: P.detail && ((u, v) => P.detail(...back(u, v))),
  };
}

// A notebook page: a thin slab with its top right corner folded over, ruled rows already written in (shown as
// darker dots), and the margin line. write[k] is how much of row k is written.
export function page({ x0 = -15, y0 = -21, x1 = 15, y1 = 19, ear = 7, write = [0.9, 0.6, 1, 0.5, 0.8] } = {}) {
  const body = rrect(x0, y0, x1, y1, 2);
  const ins = (u, v) => body(u, v) && !(u - (x1 - ear) > v - y0);
  const detail = (u, v) => {
    if (u > x1 - ear && v < y0 + ear) return 0.3;                               // the fold, turned to the light
    if (Math.abs(u - (x0 + 6)) < 0.5 && v > y0 + 3 && v < y1 - 3) return -0.22;  // the margin line
    const k = Math.floor((v - y0 - 6) / 6), f = v - y0 - 6 - k * 6;
    if (k < 0 || k >= write.length || f >= 1.6 || v > y1 - 4) return 0;
    const a = x0 + 9, b = a + (x1 - x0 - 13) * write[k];
    return u > a && u < b && Math.floor((u - a) * 0.9 + k * 3) % 5 !== 4 ? -0.32 : 0;   // words, with gaps
  };
  return slab(ins, { bevel: 2, detail });
}

/**
 * Draws one icon. parts(L, ti) gives the parts for this moment, back to front: shape parts from above plus
 * { dim?: true for the quiet paper behind, printed in the neutral, neutral?: true for a front part in the neutral, main?: true for the part the intro brings in last and glints take their colour
 *   from (else the last), from?: when in the intro it starts to dissolve in, hide?(u, v): cells left out, falling
 *   through to the part behind, z?: parts with the same z cast no shadow on each other }. L is loop time, ti intro time (INTRO once it is over).
 * extra(p, L, ti, T, intro) draws loose bits on top, T = { near, hot } colours (and at, used by glint).
 * view = { z, x, y } scales and centres the drawing, so every icon fills the same box in its frame.
 */
export function dither(p, t, o, parts, extra, { z = 1, x: vx = 0, y: vy = 0 } = {}) {
  const intro = !!o.intro, L = intro ? 0 : t, ti = intro ? t : INTRO, dark = o.mode !== "light";
  const ph = L / LOOP, frame = Math.round(L * 30);
  const list = parts(L, ti);
  const mainK = list.some((P) => P.main) ? list.findIndex((P) => P.main) : list.length - 1;
  // four tones, deep to pale; on the dark theme the deepest is pushed down so shadow sinks into the night, on the
  // light theme the parts that carry the meaning move a step deeper, so they stand out from the pale page
  const ramps = list.map((P) => { const C = fit(P.dim || P.neutral ? o.neutral : o.palette, 5); return dark ? [scale(C[1], 0.5), C[2], C[3], C[4]] : P.dim ? [C[1], C[2], C[3], C[4]] : [C[0], C[1], C[2], C[3]]; });
  const show = list.map((P, k) => !intro ? 1 : ease.outCubic(seg(ti, P.from ?? (k === mainK && list.length > 1 ? 0.3 : 0.04), Math.min(INTRO, (P.from ?? (k === mainK && list.length > 1 ? 0.3 : 0.04)) + 0.36))));

  // the light swings to and fro across the top left; the object bobs a pixel
  const th = -2.3 + 0.5 * Math.sin(TAU * ph), Lv = unit([Math.cos(th) * 0.7, Math.sin(th) * 0.7, 0.55]);
  const bob = Math.round(Math.sin(TAU * ph * 2 + 0.6) * 0.8);

  // which part is in front at each cell (own, for the cast shadow) and which is drawn there (vis: hidden cells and
  // cells not yet dissolved in fall through to the part behind)
  const W = 64, own = new Int8Array(W * W).fill(-1), vis = new Int8Array(W * W).fill(-1), uv = new Float32Array(W * W * 2);
  for (let y = -32; y < 32; y++) for (let x = -32; x < 32; x++) {
    const u = (x + 0.5) / z - vx, v = (y + 0.5 - bob) / z - vy, i = (y + 32) * W + x + 32, d = b8(x + 32, y + 32);
    uv[i * 2] = u; uv[i * 2 + 1] = v;
    for (let k = list.length - 1; k >= 0; k--) {
      const P = list[k];
      if (show[k] <= d || !P.ins(u, v)) continue;
      if (own[i] < 0) own[i] = k;
      if (!(P.hide && P.hide(u, v))) { vis[i] = k; break; }
    }
  }
  const visAt = (x, y) => (x < -32 || x > 31 || y < -32 || y > 31 ? -1 : vis[(y + 32) * W + x + 32]);

  // the halo: how far each empty cell is from the object, and which part is nearest
  const R = 5, dist = new Float64Array(W * W).fill(99), from = new Int32Array(W * W).fill(-1), queue = [];
  for (let i = 0; i < W * W; i++) if (vis[i] >= 0) { dist[i] = 0; from[i] = i; queue.push(i); }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q], x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy;
      if (X < 0 || X >= W || Y < 0 || Y >= W) continue;
      const j = Y * W + X, s = from[i], d = Math.hypot(X - (s % W), Y - ((s / W) | 0));
      if (d < dist[j] && d <= R) { dist[j] = d; from[j] = s; queue.push(j); }
    }
  }
  const shimmer = Math.floor(frame / 6) % 12, sx = (shimmer * 3) & 7, sy = (shimmer * 5) & 7;
  const fade = intro ? ease.outCubic(seg(ti, 0.1, 0.7)) : 1;
  for (let i = 0; i < W * W; i++) {
    if (vis[i] >= 0 || from[i] < 0) continue;
    const x = i % W, y = (i / W) | 0, s = from[i], k = vis[s];
    const ox = x - (s % W), oy = y - ((s / W) | 0), side = clamp(0.5 + 0.5 * ((ox + oy) / (Math.hypot(ox, oy) || 1)) * 0.71);
    const h = (1 - dist[i] / (R + 1)) * (0.12 + 0.88 * side) * fade * (list[k].dim ? 0.6 : 1);
    const grain = 0.55 * b8(x + sx, y + sy) + 0.45 * rand(o.seed | 0, x, y, shimmer);   // ordered, loosened so it never lines up
    if (grain < h * h * 0.5) p.dot(x - 32, y - 32, ramps[k][dark ? 0 : 1]);
  }

  // the parts: lit, shadowed by what is in front, and printed in four tones (and the empty fifth) of their colour
  for (let y = -32; y < 32; y++) for (let x = -32; x < 32; x++) {
    const i = (y + 32) * W + x + 32, k = vis[i];
    if (k < 0) continue;
    const P = list[k], u = uv[i * 2], v = uv[i * 2 + 1], n = P.normal(u, v);
    const dl = n[0] * Lv[0] + n[1] * Lv[1] + n[2] * Lv[2], spec = Math.max(0, 2 * dl * n[2] - Lv[2]) ** 12;
    let s = 0.08 + 0.82 * Math.max(0, dl) + 0.3 * spec;
    if (P.detail) s += P.detail(u, v);
    for (let d = 1; d <= 3; d++) { const j = visAt(x - d, y - d); if (j >= 0 && (list[j].z ?? j) > (P.z ?? k)) { s *= 0.42; break; } }
    // dark theme: light is printed (the brighter, the denser and paler); light theme: shadow is inked (the darker,
    // the denser and deeper), so the lit side goes pale and the shadow side deep, as dither on paper does
    const q = dark ? (P.dim ? clamp(s) * 0.38 : 0.16 + 0.84 * clamp(s)) : P.dim ? 0.06 + 0.42 * (1 - clamp(s)) : 0.4 + 0.6 * (1 - clamp(s));
    const lev = q * 4, b = Math.floor(lev), tone = Math.min(4, b + (lev - b > b4(x + 32, y + 32) ? 1 : 0));
    if (tone > 0) p.dot(x, y, ramps[k][dark ? tone - 1 : 4 - tone]);
  }
  if (extra) { const r = ramps[mainK], at = (x, y) => [(x + vx) * z, (y + vy) * z]; extra(p, L, ti, dark ? { at, near: r[2], hot: r[3] } : { at, near: r[1], hot: r[0] }, intro); }
}

// A star glint that grows and shrinks over t in 0..1.
export function glint(p, T, x, y, t, arm = 4) {
  if (t <= 0 || t >= 1) return;
  sparkle(p, ...T.at(x, y).map(Math.round), arm * Math.sin(Math.PI * t), T.near, T.hot, 0);
}
export { fit, clamp, seg, ease, lerp, rand, TAU };
