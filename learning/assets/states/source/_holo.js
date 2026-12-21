// Shared by the Gramma state icons: 64 x 64 holograms. Each icon is a few flat parts (a page, a tick, a lock)
// projected as light in its own colour: a bright edge, a fill of rolling scanlines, inner lines for detail.
// The parts float over a projector ring and turn a little to and fro, so they read as one object in space.
//
// Time: an icon is a seamless loop of LOOP seconds. With o.intro it draws the INTRO instead: the projector ring
// draws itself, a scan bar comes down and writes the parts in white-hot rows that cool, and the intro's last
// frame is the loop's first. Palettes are 5 steps (outline, shadow, body, lit, highlight); o.mode picks how they
// are used, bright edges and glow on the dark theme, deep edges and no glow on the light one.
import { fit, clamp, seg, ease, rand, lerp, cycle, sparkle, hex, TAU, WHITE } from "../../core/index.js";

export const INTRO = 0.8, LOOP = 2.4;
export const HOLO = { size: [64, 64], origin: [32, 32], fps: 30, loop: true, bg: "dark", duration: LOOP };
export const HOLO_OPTS = { mode: "dark", intro: 0, seed: 1 };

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
export const disc = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) <= r;
export const ring = (cx, cy, r, w) => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) <= w / 2;
export const and = (...fs) => (x, y) => fs.every((f) => f(x, y));
export const or = (...fs) => (x, y) => fs.some((f) => f(x, y));
export const not = (f) => (x, y) => !f(x, y);
// A thick stroke along a polyline, cut to fraction k of its length.
export function stroke(pts, r, k = 1) {
  const segs = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = L * clamp(k);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1e-6, u = Math.min(1, left / l);
    segs.push([x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
    left -= l;
  }
  if (!segs.length) return () => false;
  return (x, y) => {
    for (const [ax, ay, bx, by] of segs) {
      const dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9));
      if (Math.hypot(x - ax - dx * u, y - ay - dy * u) <= r) return true;
    }
    return false;
  };
}
// Turn a shape by a about (cx, cy), or move it.
export const turn = (f, a, cx = 0, cy = 0) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => { const dx = x - cx, dy = y - cy; return f(cx + dx * c + dy * s, cy - dx * s + dy * c); }; };
export const move = (f, dx, dy) => (x, y) => f(x - dx, y - dy);

// A notebook page: rounded, its top right corner folded. Its detail is the ruled rows, written in short dashes
// (the dictation), and the margin line. write[k] is how much of row k is written.
export function pageShape({ x0 = -15, y0 = -21, x1 = 15, y1 = 19, ear = 7, write = [0.9, 0.6, 1, 0.5, 0.8] } = {}) {
  const body = rrect(x0, y0, x1, y1, 2);
  const ins = (u, v) => body(u, v) && !(u - (x1 - ear) > v - y0);
  const fold = (u, v) => (Math.abs(u - (x1 - ear)) < 0.6 && v >= y0 && v <= y0 + ear) || (Math.abs(v - (y0 + ear)) < 0.6 && u >= x1 - ear);
  const detail = (u, v) => {
    if (fold(u, v)) return 2;
    if (Math.abs(u - (x0 + 6)) < 0.5 && v > y0 + 3 && v < y1 - 3) return 1;   // the margin line
    const k = Math.floor((v - y0 - 6) / 6), f = v - y0 - 6 - k * 6;
    if (k < 0 || k >= write.length || f >= 1 || v > y1 - 4) return 0;
    const w = write[k], a = x0 + 9, b = a + (x1 - x0 - 13) * w;
    return u > a && u < b && Math.floor((u - a) * 0.9 + k * 3) % 5 !== 4 ? 2 : 0;   // words with gaps
  };
  return { ins, detail };
}

// Opaque pixels are set, translucent ones blended (never dithered: dither reads as speckle at this size).
const put = (p, x, y, c, a = 1) => (a >= 1 ? p.dot(x, y, c) : a > 0 && p.blend(x, y, c, a));

// ---- the projector ----
function base(p, E, k, mode, spin) {
  // the ring the hologram stands over: dashes that turn, the near half brighter
  const cy = 25, rx = 17, ry = 3.4;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU, s = Math.sin(a), u = i / 48;
    if (u > k) continue;
    const run = ((i / 48 - spin / TAU) % 1 + 1) % 1 < 0.18;
    put(p, Math.cos(a) * rx, cy + s * ry, run ? E.hot : s > 0 ? E.near : E.far, run ? 1 : s > 0 ? 0.9 : 0.5);
  }
}

/**
 * Draws one hologram. parts(L, ti) gives the parts for this moment, back to front, each
 * { ins(u, v), detail?(u, v) -> 0 | 1 (dim line) | 2 (bright line), C: palette, dim?: true for a quieter part, main?: true for
 *   the part whose colour the ring and corners take (else the last), hide?(u, v): cells of it left undrawn (still its own),
 *   from?: 0..1, when in the intro it starts to appear }. L is loop time, ti intro time (INTRO once it is over).
 * extra(p, L, ti, tone) draws loose bits on top (sparkles, marks).
 */
export function holo(p, t, o, parts, extra) {
  const intro = !!o.intro, L = intro ? 0 : t, ti = intro ? t : INTRO, dark = o.mode !== "light", S = o.seed | 0;
  const ph = L / LOOP, frame = Math.round(L * 30);
  const tone = (C, dim) => {
    C = fit(C, 5);
    return dark
      ? dim ? { edge: C[2], hot: WHITE, line: C[3], fill: C[2], faint: C[1], fa: 0.3, ffa: 0.07, near: C[3], far: C[1], glow: C[3] }
            : { edge: C[4], hot: WHITE, line: C[4], fill: C[3], faint: C[2], fa: 1, ffa: 0.75, near: C[3], far: C[1], glow: C[3] }
      : dim ? { edge: C[2], hot: C[3], line: C[1], fill: C[2], faint: C[3], fa: 0.26, ffa: 0.06, near: C[1], far: C[3], glow: C[2] }
            : { edge: C[1], hot: C[3], line: C[0], fill: C[2], faint: C[3], fa: 1, ffa: 0.7, near: C[1], far: C[3], glow: C[2] };
  };
  const list = parts(L, ti);
  const main = tone((list.find((P) => P.main) ?? list[list.length - 1]).C);

  // the whole object turns to and fro about its upright axis, and bobs a pixel
  const yaw = 0.3 * Math.sin(TAU * ph), bob = Math.round(Math.sin(TAU * ph * 2 + 0.6) * 0.9);
  const F = 80, ca = Math.cos(yaw), sa = Math.sin(yaw);
  const local = (x, y) => { const u = (x * F) / (F * ca - x * sa), z = u * sa, v = ((y - bob + 2) * (F + z)) / F; return [u, v]; };

  // the intro's scan bar writes the object in from the top; in the loop a bar sweeps it once, from 0.35 to 0.75
  const bar = intro ? lerp(-26, 26, ease.inOutQuad(seg(ti, 0.12, 0.62))) : ph > 0.35 && ph < 0.75 ? lerp(-26, 26, seg(ph, 0.35, 0.75)) : null;
  const shown = (y) => !intro || ti >= 0.62 || y < bar;
  // a glitch: two rows of the object torn sideways for three frames, once a loop
  const torn = !intro && frame >= 52 && frame < 55;
  const tearAt = (y) => (torn && (Math.abs(y - (frame - 54) * 7 + 6) < 1.5 || Math.abs(y - 9 + frame % 3) < 1) ? (rand(S, frame, y) < 0.5 ? -2 : 2) : 0);
  // the intro also flickers once, interlaced, as the bar leaves
  const interlace = intro && ti > 0.66 && ti < 0.72;
  const scroll = Math.floor(L * 15) % 3;

  // which part owns each cell (the frontmost one inside), so edges are drawn where ownership changes
  // A hidden cell of a part falls through to the part behind it (vis), drawn there without an edge.
  const W = 64, own = new Int8Array(W * W).fill(-1), vis = new Int8Array(W * W).fill(-1), uv = new Float32Array(W * W * 2);
  for (let y = -32; y < 32; y++) for (let x = -32; x < 32; x++) {
    const [u, v] = local(x + 0.5, y + 0.5), i = (y + 32) * W + x + 32;
    uv[i * 2] = u; uv[i * 2 + 1] = v;
    for (let k = list.length - 1; k >= 0; k--) {
      const P = list[k];
      if (intro && P.from !== undefined && ti < P.from) continue;
      if (!P.ins(u, v)) continue;
      if (own[i] < 0) own[i] = k;
      if (!(P.hide && P.hide(u, v))) { vis[i] = k; break; }
    }
  }
  const at = (x, y) => (x < -32 || x > 31 || y < -32 || y > 31 ? -1 : own[(y + 32) * W + x + 32]);
  const tones = list.map((P) => tone(P.C, P.dim));

  base(p, main, ease.outCubic(seg(ti, 0, 0.35)), o.mode, ph * TAU);

  for (let y = -32; y < 32; y++) {
    if (!shown(y) || (interlace && y & 1)) continue;
    const dx = tearAt(y), hotRow = bar !== null && Math.abs(y - bar) < 1.2, warm = bar !== null && intro && y < bar && bar - y < 6;
    for (let x = -32; x < 32; x++) {
      const i = (y + 32) * W + x + 32, k = vis[i];
      if (k < 0) continue;
      const T = tones[k], P = list[k];
      const edge = own[i] === k && (at(x - 1, y) !== k || at(x + 1, y) !== k || at(x, y - 1) !== k || at(x, y + 1) !== k);
      const d = P.detail ? P.detail(uv[i * 2], uv[i * 2 + 1]) : 0;
      let c, a = 1;
      if (edge) c = T.edge;
      else if (d === 2) c = T.line;
      else if (d === 1) c = T.edge, a = 0.6;
      else if ((y + scroll) % 3 === 0) c = T.fill, a = T.fa;
      else c = T.faint, a = T.ffa;
      if (hotRow && (edge || d || (y + scroll) % 3 === 0)) c = T.hot, a = 1;
      else if (warm && (edge || d)) c = T.hot, a = dark ? 0.85 : 1;
      if (dx) p.blend(x + dx - Math.sign(dx), y, hex(dark ? "#ff4fd8" : "#c0249f"), 0.4);
      put(p, x + dx, y, c, a);
    }
  }

  // data bits drifting up from the ring
  if (!intro) cycle(L, LOOP, 7, S + 3, (r) => r.range(0.7, 1.2), (age, life, r) => {
    const q = age / life, x = r.range(-13, 13), y = lerp(24, 4, q);
    put(p, x, y, r.chance(0.3) ? main.hot : main.near, Math.min(1, (1 - q) * 2));
  });
  // HUD corners snap in around it
  const kc = ease.outBack(seg(ti, 0.05, 0.3), 1.6), off = lerp(6, 0, kc);
  if (kc > 0) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = sx * (27 + off), cy = sy * (25 + off) - 3;
    for (let j = 0; j < 4; j++) { put(p, cx - sx * j, cy, main.far, 0.8); if (j) put(p, cx, cy - sy * j, main.far, 0.8); }
  }
  if (extra) extra(p, L, ti, main, intro);
}

// A star glint that grows and shrinks over t in 0..1.
export function glint(p, T, x, y, t, arm = 4) {
  if (t <= 0 || t >= 1) return;
  sparkle(p, x, y, arm * Math.sin(Math.PI * t), T.near, T.hot, 0.25);
}
export { fit, clamp, seg, ease, lerp, rand, TAU, WHITE };
