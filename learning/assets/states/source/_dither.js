// Shared by the Gramma state icons: 128 x 128 dither objects, shown one cell to one CSS pixel. Each icon is a few
// machined parts (a page, a tick, a lock) shaded as 3D volumes and printed in ordered (Bayer) dither, light from the
// top left: chamfered edges, seams, a visible thickness, and channels with light running in them. Half of it is
// neutral (the paper, in the app's warm grey: o.neutral) and half coloured (what the state is about: o.palette),
// four tones each plus a pale core tone for the light channels.
//
// Time: an icon is a seamless loop of LOOP seconds. With o.intro it draws the INTRO instead: the parts dissolve in
// through the dither matrix, the main one a beat after the rest, and the intro's last frame is the loop's first.
// In the loop the light swings to and fro, so the dither moves across the volumes, the object bobs a pixel, light
// runs through the channels, and each icon plays its own small act. o.mode is "dark" or "light" (its theme).
//
// Shapes are written in units: the frame is 64 units across (-32..32), so a cell is half a unit.
import { fit, hex, clamp, seg, ease, lerp, rand, sparkle, scale, TAU } from "../../core/index.js";

export const INTRO = 0.8, LOOP = 2.4, SIZE = 128;
export const DITHER = { size: [SIZE, SIZE], origin: [SIZE / 2, SIZE / 2], fps: 30, loop: true, bg: "dark", duration: LOOP };
export const DITHER_OPTS = { mode: "dark", intro: 0, seed: 1, neutral: ["#050505", "#6b665e", "#8f8a81", "#b8b2a7", "#ece8e1"] };

// ---- the dither matrices: 4 x 4 for tones, 8 x 8 for the dissolve and the light ----
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const b4 = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const B2 = [0, 2, 3, 1];
const b8 = (x, y) => (4 * B4[(y & 3) * 4 + (x & 3)] + B2[((y >> 2) & 1) * 2 + ((x >> 2) & 1)] + 0.5) / 64;

// ---- shapes: depth(u, v) is how far a point is inside the edge (negative outside) ----
export const rect = (x0, y0, x1, y1, r = 0) => {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
  return (u, v) => { const x = Math.abs(u - cx) - hx, y = Math.abs(v - cy) - hy; return r - Math.hypot(Math.max(x, 0), Math.max(y, 0)) - Math.min(Math.max(x, y), 0); };
};
export const disc = (cx, cy, r) => (u, v) => r - Math.hypot(u - cx, v - cy);
export const poly = (pts) => (u, v) => {
  let c = false, d = Infinity;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j], ex = xj - xi, ey = yj - yi, a = clamp(((u - xi) * ex + (v - yi) * ey) / (ex * ex + ey * ey));
    d = Math.min(d, Math.hypot(u - xi - ex * a, v - yi - ey * a));
    if (yi > v !== yj > v && u < (ex * (v - yi)) / ey + xi) c = !c;
  }
  return c ? d : -d;
};
export const both = (a, b) => (u, v) => Math.min(a(u, v), b(u, v));
const unit = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };

// ---- parts: { at(u, v) -> nothing outside, else { n: the way it faces, d: a shade offset, lum: 0..1 light } } ----
// A plate with a chamfered edge `bevel` wide. more(u, v, e) adds { d, lum, n } to its face, e being the depth.
export function plate(depth, { bevel = 1.2, slope = 1.3, curl = 0.008, more } = {}) {
  return {
    at(u, v) {
      const e = depth(u, v);
      if (e < 0) return;
      const m = more?.(u, v, e);
      if (e < bevel) {
        const gx = depth(u - 0.2, v) - depth(u + 0.2, v), gy = depth(u, v - 0.2) - depth(u, v + 0.2), l = Math.hypot(gx, gy) || 1;
        return { n: unit([(gx / l) * slope, (gy / l) * slope, 1]), d: m?.edge ?? 0, lum: 0 };
      }
      return { n: m?.n ?? unit([u * curl, v * curl, 1]), d: (m?.d ?? 0) - (e < bevel + 0.45 ? 0.1 : 0), lum: m?.lum ?? 0 };
    },
  };
}
// Gives a part thickness: a side wall h units deep toward (dx, dy), layered(k) shading it by how deep it is.
export const extrude = (P, h, { dx = 0.7, dy = 1, layered } = {}) => ({
  ...P,
  at(u, v) {
    const f = P.at(u, v);
    if (f) return f;
    for (let k = 0.5; k <= h; k += 0.5) if (P.at(u - k * dx, v - k * dy)) return { n: [0.45, 0.72, 0.53], d: layered ? layered(k, u, v) : k > h - 0.5 ? -0.1 : 0, lum: 0 };
  },
});
// A machined bar along a polyline, cut to fraction k of its length: square ends, chamfered edges, a flat top with a
// groove down the middle that holds the light. light(q, s) is the light at fraction q; joints are seams at given q.
export function bar(pts, r, { k = 1, light, joints = [], bevel = r * 0.36, more } = {}) {
  const segs = [];
  let full = 0;
  for (let i = 1; i < pts.length; i++) full += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const len = full * clamp(k);
  let s0 = 0;
  for (let i = 1; i < pts.length && s0 < len; i++) {
    const [x, y] = pts[i - 1], l = Math.hypot(pts[i][0] - x, pts[i][1] - y) || 1e-6;
    segs.push({ x, y, tx: (pts[i][0] - x) / l, ty: (pts[i][1] - y) / l, l: Math.min(l, len - s0), s0 });
    s0 += l;
  }
  const near = (u, v) => {
    let best = Infinity, s = 0;
    for (let i = 0; i < segs.length; i++) {
      const g = segs[i], a = (u - g.x) * g.tx + (v - g.y) * g.ty, lo = i ? 0 : -Infinity, hi = i < segs.length - 1 ? g.l : Infinity;
      const c = Math.max(lo, Math.min(hi, a)), d = Math.hypot(u - g.x - g.tx * c, v - g.y - g.ty * c);
      if (c < 0 || c > g.l) { if (Math.max(d, r + Math.max(-c, c - g.l)) < best) { best = Math.max(d, r + Math.max(-c, c - g.l)); s = g.s0 + c; } }
      else if (d < best) { best = d; s = g.s0 + c; }
    }
    return [best, s];
  };
  const depth = (u, v) => { const [d, s] = near(u, v); return Math.min(r - d, s, len - s); };
  return segs.length ? plate(depth, { bevel, more(u, v, e) {
    const [d, s] = near(u, v), q = s / full, w = r * 0.17, inset = r * 0.75, m = more?.(q, s, d);
    if (m) return m;
    if (joints.some((j) => Math.abs(q - j) * full < 0.3)) return { d: -0.42 };
    if (light && s > inset && s < len - inset) { if (d < w) return { d: -0.5, lum: light(q, s) }; if (d < w + 0.55) return { d: -0.4 }; }
    return { d: 0 };
  } }) : { at() {} };
}
// A pulse of light at place p (0..1, wrapping), w wide.
export const pulse = (q, p, w = 0.16) => { const d = Math.abs(((q - p + 1.5) % 1) - 0.5); return Math.max(0, 1 - d / w); };
// Loose square chips: [x, y, half size].
export const chips = (list) => ({ at(u, v) { for (const [x, y, r] of list) if (Math.abs(u - x) <= r && Math.abs(v - y) <= r) return { n: u - x < -r + 0.5 || v - y < -r + 0.5 ? [-0.5, -0.5, 0.7] : u - x > r - 0.5 || v - y > r - 0.5 ? [0.5, 0.6, 0.6] : [0, 0, 1], d: 0, lum: 0 }; } });

// A pencil from its eraser (ax, ay) to its point (bx, by): a hexagonal body with a light strip let into its top face,
// a ribbed metal ring, a round eraser, a sharpened cone and the lead. Three parts: the ends neutral, the body coloured.
export function pencil(ax, ay, bx, by, r, light = () => 0.5) {
  const L = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / L, ty = (by - ay) / L;
  const local = (u, v) => { const x = u - ax, y = v - ay; return [(x * tx + y * ty) / L, -x * ty + y * tx]; };
  const face = (q, z) => unit([-ty * q, tx * q, z]);
  const wood = 0.74, half = (t) => (t > wood ? (r * (1 - t)) / (1 - wood) : t < 0.09 ? r * 0.92 : t < 0.21 ? r * 0.98 : r);
  const edge = (n) => wood + 0.035 * Math.abs(Math.sin((Math.PI * 1.5 * n) / r));      // the scalloped edge where it was sharpened
  const part = (at, more) => ({ at, z: 9, from: 0.3, ...more });
  return [
    part((u, v) => {                                                                       // the eraser and the ring
      const [t, n] = local(u, v);
      if (t < 0 || t > 0.21 || Math.abs(n) > half(t) || (t < 0.03 && Math.abs(n) > r * (0.6 + t * 11))) return;
      const q = n / half(t);
      if (t < 0.09) return { n: face(q * 0.95, Math.sqrt(1 - q * q * 0.9)), d: t > 0.08 ? -0.4 : 0.05, lum: 0 };
      return { n: face(q * 0.95, Math.sqrt(1 - q * q * 0.9)), d: [0.2, -0.35, 0.15, 0.15, -0.35, 0.2, -0.45][Math.min(6, Math.floor((t - 0.09) / 0.0172))], lum: 0 };
    }, { neutral: true }),
    part((u, v) => {                                                                       // the painted body
      const [t, n] = local(u, v);
      if (t <= 0.21 || Math.abs(n) > r || t > edge(n)) return;
      const a = Math.abs(n) / r, top = a < 0.42;
      if (Math.abs(a - 0.42) < 0.06) return { n: face(0, 1), d: n < 0 === tx + ty > 0 ? 0.25 : -0.2, lum: 0 };
      if (Math.abs(t - 0.245) < 0.008 || Math.abs(t - 0.7) < 0.008) return { n: face(0, 1), d: -0.4, lum: 0 };
      if (top && t > 0.3 && t < 0.65) { if (a < 0.13) return { n: [0, 0, 1], d: -0.5, lum: light((t - 0.3) / 0.35) }; if (a < 0.25) return { n: [0, 0, 1], d: -0.35, lum: 0 }; }
      return { n: face(top ? 0 : Math.sign(n) * 0.95, top ? 1 : 0.6), d: 0, lum: 0 };
    }, { main: true }),
    part((u, v) => {                                                                       // the cone and the lead
      const [t, n] = local(u, v);
      if (t > 1 || t <= edge(n) || Math.abs(n) > half(t) + 0.2) return;
      const q = clamp(n / (half(t) + 0.2), -1, 1);
      return { n: face(q * 0.9, Math.sqrt(1 - q * q * 0.8)), d: t > 0.9 ? -0.55 : t < edge(n) + 0.012 ? -0.3 : 0.18 - 0.12 * (Math.floor(n * 2 + 40) % 2), lum: 0 };
    }, { neutral: true }),
  ];
}

// Move or turn a part, its light with it.
export const move = (P, dx, dy) => ({ ...P, at: (u, v) => P.at(u - dx, v - dy) });
export function turn(P, a, cx = 0, cy = 0) {
  const c = Math.cos(a), s = Math.sin(a);
  return { ...P, at(u, v) {
    const dx = u - cx, dy = v - cy, f = P.at(cx + dx * c + dy * s, cy - dx * s + dy * c);
    return f && { ...f, n: [f.n[0] * c - f.n[1] * s, f.n[0] * s + f.n[1] * c, f.n[2]] };
  } };
}

// A notebook page as a thin slate: binding holes down the left, a margin line, a heading with three status marks, ruled
// rows with words on them, a small bar code in the corner, and the top right corner folded over. write[k] is how
// much of row k is written; scan (0..1) is where a line of light is on its way down the page.
const CODE = [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1];
export function page({ x0 = -15, y0 = -21, x1 = 15, y1 = 19, ear = 7, write = [0.9, 0.6, 1, 0.5, 0.8, 0.7], scan = -1, code = true } = {}) {
  const cut = (u, v) => (v - y0 - (u - (x1 - ear))) * 0.707, sheet = both(rect(x0, y0, x1, y1, 1.6), cut);
  const more = (u, v) => {
    const x = u - x0, y = v - y0, line = scan < 0 ? 0 : clamp(1 - Math.abs(y - scan * (y1 - y0)) / 0.5), trail = scan < 0 ? 0 : 0.16 * clamp(1 - (scan * (y1 - y0) - y) / 7) * (scan * (y1 - y0) > y ? 1 : 0);
    const fx = u - (x1 - ear);
    if (fx > 0 && y < ear) return { n: unit([-0.35, 0.1, 0.9]), d: fx < 0.6 || y > ear - 0.6 ? -0.5 : 0.12 };      // the fold
    if (fx > -1.4 && y < ear + 1.6 && y > fx) return { d: -0.28 };                                                  // and its shadow
    const hy = ((y - 4) % 4.5) - 1.4, hole = y > 3 && y < y1 - y0 - 2 ? Math.hypot(x - 3, hy) : 9;
    if (hole < 1) return { d: -0.95 };
    if (hole < 1.6) return { d: hy > 0 ? 0.2 : -0.25 };
    if (Math.abs(x - 6) < 0.3) return { d: -0.3 };
    let d = trail;
    const w = x1 - x0;
    if (y > 3.6 && y < 5.4 && x > 8.5 && x < 8.5 + w * 0.32) d -= 0.5;                                              // the heading
    for (let i = 0; i < 3; i++) if (Math.hypot(x - w * 0.32 - 11 - i * 2, y - 4.5) < 0.7) d -= i ? 0.25 : 0.6;
    const k = Math.floor((y - 9) / 4.6), f = y - 9 - k * 4.6, cx = w - 8.5, cy = y1 - y0 - 6, inCode = code && x > cx - 1 && y > cy - 1;
    if (inCode) { const i = Math.floor((x - cx) / 0.5); if (y > cy && y < cy + 3.5 && i >= 0 && CODE[i]) d -= 0.5; }
    else if (k >= 0 && k < write.length && x > 8.5 && x < w - 2.5 && y < y1 - y0 - 2) {
      if (f > 0.4 && f < 1.6 && x < 8.5 + (w - 11.5) * write[k] && rand(3, k, Math.floor((x - 8.5) / 1.5)) > 0.2) d -= 0.4;   // words
      else if (f > 2.6 && f < 3.1) d -= 0.13;                                                                             // the rule
    }
    return { d, lum: line > 0.3 ? 1 : 0 };
  };
  return { ...extrude(plate(sheet, { bevel: 0.9, more }), 1.5), dim: true, sheet, more };
}

/**
 * Draws one icon. parts(L, ti) gives the parts for this moment, back to front: parts from above plus
 * { dim?: true for the quiet paper behind, printed in the neutral, neutral?: true for a front part in the neutral,
 *   main?: true for the part the intro brings in last and glints take their colour from (else the last), from?: when
 *   in the intro it starts to dissolve in, hide?(u, v): cells left out, falling through to the part behind,
 *   z?: parts with the same z cast no shadow on each other }. L is loop time, ti intro time (INTRO once it is over).
 * extra(p, L, ti, T, intro) draws loose bits on top, T = { near, hot } colours (and at, used by glint).
 * view = { z, x, y } scales and centres the drawing, so every icon fills the same box in its frame.
 */
export function dither(p, t, o, parts, extra, { z = 1, x: vx = 0, y: vy = 0 } = {}) {
  const intro = !!o.intro, L = intro ? 0 : t, ti = intro ? t : INTRO, dark = o.mode !== "light", ph = L / LOOP, H = SIZE / 2, Z = z * 2;
  const list = parts(L, ti), mainK = list.some((P) => P.main) ? list.findIndex((P) => P.main) : list.length - 1;
  // four tones, deep to pale, and the core tone of its light. On the dark theme the deepest is pushed down so shadow
  // sinks into the night; on the light theme the front parts move a step deeper, so they stand out from the paper.
  const ramps = list.map((P) => {
    const grey = P.dim || P.neutral, C = fit(grey ? o.neutral : o.palette, 5);
    return dark ? [scale(C[1], P.dim ? 0.42 : 0.5), P.dim ? scale(C[1], 0.8) : C[2], C[3], C[4], C[4]] : P.dim ? [C[1], C[2], C[3], C[4], hex("#fffdf8")] : [C[0], C[1], C[2], C[3], C[4]];
  });
  const show = list.map((P, k) => { const f = P.from ?? (k === mainK && list.length > 1 ? 0.3 : 0.04); return intro ? ease.outCubic(seg(ti, f, Math.min(INTRO, f + 0.36))) : 1; });

  // the light swings to and fro across the top left; the object bobs a pixel
  const th = -2.3 + 0.5 * Math.sin(TAU * ph), Lv = unit([Math.cos(th) * 0.7, Math.sin(th) * 0.7, 0.55]), bob = Math.round(Math.sin(TAU * ph * 2 + 0.6) * 1.3);

  // what is in front at each cell (cells hidden or not yet dissolved in fall through to the part behind)
  const vis = new Int8Array(SIZE * SIZE).fill(-1), hit = new Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const u = (x - H + 0.5) / Z - vx, v = (y - H + 0.5 - bob) / Z - vy, b = b8(x, y);
    for (let k = list.length - 1; k >= 0; k--) {
      if (show[k] <= b || list[k].hide?.(u, v)) continue;
      const f = list[k].at(u, v);
      if (f) { vis[y * SIZE + x] = k; hit[y * SIZE + x] = f; break; }
    }
  }
  const depthOf = (k) => list[k].z ?? k;
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x, k = vis[i];
    if (k < 0) continue;
    const P = list[k], f = hit[i], n = f.n, dl = n[0] * Lv[0] + n[1] * Lv[1] + n[2] * Lv[2];
    let s = 0.08 + 0.82 * Math.max(0, dl) + 0.3 * Math.max(0, 2 * dl * n[2] - Lv[2]) ** 12 + f.d;
    for (let d = 1; d <= 5 && d <= x && d <= y; d++) { const j = vis[i - d * SIZE - d]; if (j >= 0 && depthOf(j) > depthOf(k)) { s *= d < 4 ? 0.4 : 0.65; break; } }
    if (f.lum > b8(x, y)) { p.dot(x - H, y - H, ramps[k][4]); continue; }
    // dark theme: light is printed (the brighter, the denser and paler); light theme: shadow is inked (the darker,
    // the denser and deeper), so the lit side goes pale and the shadow side deep, as dither on paper does
    s = clamp(s);
    const q = dark ? (P.dim ? 0.1 + s * 0.4 : 0.18 + 0.82 * s) : P.dim ? 0.13 + 0.62 * (1 - s) : 0.36 + 0.64 * (1 - s);
    const lev = q * 4, b = Math.floor(lev), tone = Math.min(4, b + (lev - b > b4(x, y) ? 1 : 0));
    if (tone > 0) p.dot(x - H, y - H, ramps[k][dark ? tone - 1 : 4 - tone]);
  }
  if (extra) { const r = ramps[mainK], at = (x, y) => [(x + vx) * Z, (y + vy) * Z]; extra(p, L, ti, dark ? { at, near: r[2], hot: r[3] } : { at, near: r[1], hot: r[0] }, intro); }
}

// A star glint that grows and shrinks over t in 0..1.
export function glint(p, T, x, y, t, arm = 7) {
  if (t <= 0 || t >= 1) return;
  sparkle(p, ...T.at(x, y).map(Math.round), arm * Math.sin(Math.PI * t), T.near, T.hot, 0);
}
export { clamp, seg, ease, lerp, rand, TAU, unit };
