/*
 * Gramma — the characters, the medals, the podium and the streak's flame (spec 07 / Avatar), in the hand of the state icons.
 *
 * The same dither as assets/states/source/_dither.js, drawn live because a character has 30 tiers and 7 effects:
 * machined parts shaded as volumes and printed in ordered dither, light from the top left, no outlines. Half of a
 * character is the notebook's paper and half is one of the app's colours. An object's cells are worked out once;
 * each frame only moves the light, so a figure costs about a millisecond.
 *
 * A tier changes the armour, never the colour: inside every five tiers the character gains shoulders, boots, a chest
 * band and a cape, and every five tiers its metal changes. The effect belongs to the global rank: a laurel in gold,
 * silver or bronze for the first three, a ring of light (4-10), glints (11-100), one glint (101-1000), or none.
 *
 *   GrammaAvatar.CHARACTERS                    → [{ id, name }]
 *   GrammaAvatar.band(rank)                    → 0..6 (6: no effect)
 *   GrammaAvatar.portrait({char, tier, rank})  → html: the head, for a row; its frame repeats the rank's effect
 *   GrammaAvatar.figure({…}, {size, still})    → html: the whole figure, alive; 64, 128 or 192 cells
 *   GrammaAvatar.medal(kind, big)              → html: 'gold' | 'silver' | 'bronze'
 *   GrammaAvatar.stand(place, {plain, width})  → html: one block of the podium with its number; plain: the daily one
 *   GrammaAvatar.ember(heat, seed)             → html: one day of the streak, 0..1 high
 *   GrammaAvatar.flame(on)                     → html: the streak's flame, alive; off, it is only paper
 * A cell is one CSS pixel at every size, as in the state icons: a bigger figure has more detail, not bigger dots.
 *   GrammaAvatar.paint(root)                   → draws every one of these inside root
 *
 * The method (tone ramps, Bayer tones) follows pixelfx, https://github.com/patch-gg/pixelfx (MIT, © 2026 Patch,
 * Hugo Duprez). The five designs are this prototype's proposal; the spec leaves the drawings open.
 */
window.GrammaAvatar = (function () {
  'use strict';

  const TAU = Math.PI * 2, LOOP = 2.4, FPS = 20;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const unit = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };

  /* ---------- Ramps: outline, shadow, body, lit, light. The first five are palettes.mjs, word for word ---------- */
  const RAMP = {
    paper: { light: ['#3a3833', '#6f6a61', '#948e84', '#b8b2a7', '#d6d1c8'], dark: ['#050505', '#6b665e', '#8f8a81', '#b8b2a7', '#ece8e1'] },
    green: { light: ['#0b3a20', '#16613a', '#1e7a46', '#3fa86b', '#bfe9cf'], dark: ['#062012', '#2f8f58', '#6fd39a', '#a8ecc4', '#eafff2'] },
    red: { light: ['#4d0f08', '#962618', '#c03221', '#e0604c', '#ffd2c9'], dark: ['#2a0703', '#c94a37', '#ff8a78', '#ffb8ab', '#fff0ec'] },
    orange: { light: ['#4d1a04', '#b8410f', '#ff5b1f', '#ff8f5e', '#ffe0d0'], dark: ['#2a0e02', '#d9480f', '#ff7a45', '#ffa477', '#fff0e8'] },
    gold: { light: ['#3d2404', '#8a5a0a', '#d9951a', '#ffc94a', '#fff3c4'], dark: ['#1f1202', '#b07612', '#f0b030', '#ffd770', '#fff6d6'] },
    bronze: { light: ['#3a1a08', '#7a3f1c', '#b0683a', '#d79a6c', '#fbe3cf'], dark: ['#1e0d04', '#96552c', '#cf8652', '#eab68c', '#fdeee0'] },
    silver: { light: ['#232629', '#51575c', '#868d93', '#bcc2c6', '#f5f7f8'], dark: ['#101214', '#6a7176', '#a1a8ad', '#ced3d6', '#f8fafa'] },   // cooler than paper, so it reads on it
    ink: { light: ['#0c0b0a', '#232120', '#3a3732', '#5d5850', '#fffdf8'], dark: ['#050505', '#38342f', '#544f48', '#7a746a', '#fffdf8'] }
  };
  RAMP.metal = RAMP.page = RAMP.paper;   // page: paper that stays behind, quieter in the dark, as in the state icons
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), dim = (c, k) => c.map((v) => Math.round(v * k));
  function ramp(name, dark) {
    const C = RAMP[name][dark ? 'dark' : 'light'].map(rgb), quiet = name === 'page' || (name === 'paper' && !dark);
    return dark ? [dim(C[1], quiet ? 0.42 : 0.5), quiet ? dim(C[1], 0.8) : C[2], C[3], C[4], C[4]] : quiet ? [C[1], C[2], C[3], C[4], [255, 253, 248]] : C;
  }

  /* ---------- Shapes and parts, as in _dither.js. depth(u, v): how far inside the edge ---------- */
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], B2 = [0, 2, 3, 1];
  const b4 = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const b8 = (x, y) => (4 * B4[(y & 3) * 4 + (x & 3)] + B2[((y >> 2) & 1) * 2 + ((x >> 2) & 1)] + 0.5) / 64;
  const rect = (x0, y0, x1, y1, r = 0) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return (u, v) => { const x = Math.abs(u - cx) - hx, y = Math.abs(v - cy) - hy; return r - Math.hypot(Math.max(x, 0), Math.max(y, 0)) - Math.min(Math.max(x, y), 0); };
  };
  const disc = (cx, cy, r) => (u, v) => r - Math.hypot(u - cx, v - cy);
  const poly = (pts) => (u, v) => {
    let c = false, d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j], ex = xj - xi, ey = yj - yi, a = clamp(((u - xi) * ex + (v - yi) * ey) / (ex * ex + ey * ey));
      d = Math.min(d, Math.hypot(u - xi - ex * a, v - yi - ey * a));
      if (yi > v !== yj > v && u < (ex * (v - yi)) / ey + xi) c = !c;
    }
    return c ? d : -d;
  };
  const leaf = (cx, cy, a, l, w) => { const c = Math.cos(a), s = Math.sin(a); return (u, v) => { const x = (u - cx) * c + (v - cy) * s, y = -(u - cx) * s + (v - cy) * c; return (1 - Math.hypot(x / l, y / w)) * w; }; };
  const path = (pts, r) => (u, v) => { let d = Infinity; for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i - 1], [X, Y] = pts[i], ex = X - x, ey = Y - y, a = clamp(((u - x) * ex + (v - y) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(u - x - ex * a, v - y - ey * a)); } return r - d; };
  const any = (...list) => (u, v) => { let m = -Infinity; for (const f of list) m = Math.max(m, f(u, v)); return m; };
  const arc = (cx, cy, r, a0, a1, n = 9) => Array.from({ length: n }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (n - 1); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

  // a plate with a chamfered edge; more(u, v, e) adds { d: shade, n: facing, lum: (t) => 0..1 }
  const plate = (depth, { bevel = 1, slope = 1.3, curl = 0.02, cx = 0, cy = 0, more } = {}) => Object.assign((u, v) => {
    const e = depth(u, v);
    if (e < 0) return;
    const m = more?.(u, v, e);
    if (e < bevel) { const gx = depth(u - 0.2, v) - depth(u + 0.2, v), gy = depth(u, v - 0.2) - depth(u, v + 0.2), l = Math.hypot(gx, gy) || 1; return { n: unit([(gx / l) * slope, (gy / l) * slope, 1]), d: m?.edge ?? 0 }; }
    return { n: m?.n ?? unit([(u - cx) * curl, (v - cy) * curl, 1]), d: (m?.d ?? 0) - (e < bevel + 0.4 ? 0.1 : 0), lum: m?.lum };
  }, { depth });
  // its side wall, h deep toward the lower right. A cell far outside the part is settled by one test
  const thick = (at, h) => (u, v) => { if (at.depth(u, v) < -1.3 * h - 0.3) return; const f = at(u, v); if (f) return f; for (let k = 0.5; k <= h; k += 0.5) if (at(u - k * 0.7, v - k)) return { n: [0.45, 0.72, 0.53], d: k > h - 0.5 ? -0.1 : 0 }; };
  // the same part on both sides; its shade keeps the one light
  const both = (at) => Object.assign((u, v) => { const f = at(Math.abs(u), v); return f && u < 0 ? { ...f, n: [-f.n[0], f.n[1], f.n[2]] } : f; }, { depth: (u, v) => at.depth(Math.abs(u), v) });
  const pulse = (q, p, w) => Math.max(0, 1 - Math.abs(((((q - p) % 1) + 1.5) % 1) - 0.5) / w);

  /* ---------- One character: parts from back to front, { c: ramp, at, z?: same z, no shadow between them } ---------- */
  const CHARACTERS = [
    { id: 1, name: 'گربه', c: 'orange' }, { id: 2, name: 'سیمرغ', c: 'red' }, { id: 3, name: 'اژدها', c: 'green' },
    { id: 4, name: 'شیر', c: 'gold' }, { id: 5, name: 'جغد', c: 'ink' }
  ];
  const METALS = ['metal', 'ink', 'bronze', 'metal', 'gold', 'gold'];
  const blink = (t) => (t % 4.8 > 4.62 ? 0 : 1);
  const seam = (x, w = 0.3) => Math.abs(x) < w;

  function head(c, g) {
    const L = [], P = (ramp, at, more) => L.push({ c: ramp, at, ...more }), face = rect(-15.5, -20, 15.5, 3, 6.5);
    const glass = rect(-11.8, -14.6, 11.8, -2.4, 5);
    // the shell: a seam down the brow, two rivets, a channel with light at the cheeks
    const shell = (u, v, e) => {
      const a = Math.abs(u), gl = glass(u, v);
      if (gl > -1.1 && gl < 0) return { d: gl > -0.5 ? -0.45 : 0.22 };
      if (v < -15 && seam(u, 0.35)) return { d: -0.4 };
      if (Math.hypot(a - 12.2, v + 16.2) < 0.8) return { d: -0.45 };
      if (v > -0.6 && v < 0.6 && a > 8 && a < 12.5) return { d: -0.5, lum: (t) => 0.25 + pulse(a / 14, t / LOOP, 0.3) };
      return { d: e > 1.4 && e < 1.8 && v > -1 ? -0.12 : 0 };
    };
    if (c.id === 1) P(c.c, thick(both(plate(poly([[3.5, -18], [13.2, -29], [15.8, -11]]), { bevel: 1.1, more: (u, v) => { const e = poly([[7.6, -18.5], [12.4, -24.5], [13.6, -15]])(u, v); return { d: e > 0 ? (e < 0.5 ? -0.55 : -0.3) : 0 }; } })), 1.6), { z: 1 });
    if (c.id === 2) {                                                     // the simurgh's crest
      P('gold', thick(any3([[0, -23.5, -Math.PI / 2, 6.6, 2.3], [-5.2, -21.8, -Math.PI / 2 - 0.5, 5.6, 2], [5.2, -21.8, -Math.PI / 2 + 0.5, 5.6, 2]]), 1.2), { z: 1 });
    }
    if (c.id === 3) {
      P('metal', thick(both(plate(path([[8, -17], [11.5, -21.5], [11.2, -27.5]], 2.1), { bevel: 0.9, more: (u, v) => ({ d: Math.floor(-v * 0.7) % 2 ? -0.18 : 0.05 }) })), 1.4), { z: 1 });
      P(c.c, thick(plate(poly([[-3, -18], [0, -26], [3, -18]]), { bevel: 1 }), 1.2), { z: 1 });
      P(c.c, thick(both(plate(poly([[14, -13], [22.5, -16], [19.6, -9.6], [21, -4.4], [14, -5]]), { bevel: 0.9, more: (u, v) => ({ d: seam(v + 9.6, 0.4) ? -0.4 : 0 }) })), 1.2), { z: 1 });
    }
    if (c.id === 4) {                                                     // the mane: a toothed wheel
      P('bronze', thick(plate((u, v) => 19.6 + 1.5 * Math.cos(14 * Math.atan2(v + 8.6, u)) - Math.hypot(u, v + 8.6), { bevel: 1.2, cy: -8.6, curl: 0.03, more: (u, v) => { const a = (Math.atan2(v + 8.6, u) / TAU) * 14, f = Math.abs(a - Math.floor(a) - 0.5); return { d: f < 0.05 ? -0.4 : f > 0.44 ? 0.12 : 0 }; } }), 1.8), { z: 1 });
      P(c.c, thick(both(plate(disc(12, -20.6, 4), { bevel: 1, more: (u, v) => ({ d: Math.hypot(u - 12, v + 20.6) < 1.9 ? -0.4 : 0 }) })), 1), { z: 2 });
    }
    if (c.id === 5) P(c.c, thick(both(plate(poly([[4, -18], [15.6, -27.5], [15.5, -11]]), { bevel: 1.1, more: (u, v) => ({ d: seam((u - 11) * 0.8 + (v + 20) * 0.5, 0.35) ? -0.3 : 0 }) })), 1.6), { z: 1 });

    if (c.id === 4) { const small = rect(-13.4, -19, 13.4, 2.4, 6.5); P(c.c, thick(plate(small, { bevel: 1.3, cy: -8, more: shell }), 2), { z: 3 }); } else P(c.c, thick(plate(face, { bevel: 1.4, cy: -8, more: shell }), 2.2), { z: 3 });

    if (c.id === 5) {                                                     // the owl looks through two paper rings
      P('paper', thick(both(plate(disc(5.9, -8.6, 6.7), { bevel: 0.9, cx: 5.9, cy: -8.6, curl: 0.05, more: (u, v) => { const d = Math.hypot(u - 5.9, v + 8.6), a = (Math.atan2(v + 8.6, u - 5.9) / TAU) * 16; return { d: d < 4.5 ? -0.6 : Math.abs(a - Math.round(a)) < 0.12 ? -0.3 : 0 }; } })), 0.8), { z: 5 });
      P('ink', both(plate(disc(5.9, -8.6, 4.1), { bevel: 0.5, more: (u, v) => { const d = Math.hypot(u - 5.9, v + 8.6); return { d: -0.3, lum: d < 2.3 ? (t) => blink(t) || (Math.abs(v + 8.6) < 0.4 ? 1 : 0) : undefined }; } })), { z: 5 });
      P('gold', thick(plate(poly([[-2.6, -5.6], [2.6, -5.6], [0, 1.4]]), { bevel: 0.8 }), 1), { z: 6 });
    } else {
      const eye = rect(3.5, -11.6, 7.3, -5.4, 1.6);                       // dark glass, two lit eyes, a reflection
      P('ink', plate(glass, { bevel: 0.7, slope: -0.8, more: (u, v) => { const a = Math.abs(u); return eye(a, v) > 0 ? { d: 0, lum: (t) => (blink(t) ? 1 : Math.abs(v + 8.5) < 0.6 ? 1 : 0) } : { d: seam(u + v * 0.8 + 16, 0.8) || seam(u + v * 0.8 + 13.8, 0.35) ? 0.05 : -0.34 }; } }), { z: 5 });
      if (c.id === 1) P('ink', plate(poly([[-1.9, -1], [1.9, -1], [0, 1.2]]), { bevel: 0.4 }), { z: 5 });
      if (c.id === 2) P('gold', thick(plate(poly([[-3.6, -4.6], [0, -5.8], [3.6, -4.6], [0, 3.4]]), { bevel: 1, more: (u, v) => ({ d: seam(v + 2.2, 0.3) ? -0.5 : 0 }) }), 1.2), { z: 6 });
      if (c.id === 3) P(c.c, thick(plate(rect(-7.4, -4.4, 7.4, 3.6, 3.4), { bevel: 1.1, cy: -2, curl: 0.05, more: (u, v) => { const a = Math.abs(u); return { d: Math.hypot(a - 2.7, v + 1.9) < 0.85 ? -0.7 : seam(v - 1.2, 0.3) && a < 5 ? -0.45 : 0 }; } }), 1.4), { z: 6 });
      if (c.id === 4) { P('paper', thick(plate(any(disc(-2.6, -0.4, 3.4), disc(2.6, -0.4, 3.4)), { bevel: 0.8 }), 0.8), { z: 6 }); P('ink', plate(poly([[-2.2, -3.6], [2.2, -3.6], [0, -0.8]]), { bevel: 0.5 }), { z: 7 }); }
    }
    if (g >= 2 && c.id !== 2) P(METALS[g], thick(plate(poly([[0, -21.4], [2.8, -18.2], [0, -14.8], [-2.8, -18.2]]), { bevel: 0.9 }), 0.8), { z: 7 });   // a jewel on the brow
    if (g === 5) P('gold', thick(plate(poly([[-9, -18], [-10.4, -26], [-5, -22.6], [0, -29], [5, -22.6], [10.4, -26], [9, -18]]), { bevel: 1, more: (u, v) => ({ d: seam(v + 20, 0.35) ? -0.45 : 0, lum: Math.abs(v + 20) < 0.35 ? (t) => pulse(u / 20, t / LOOP, 0.25) : undefined }) }), 1.2), { z: 8 });   // and at the top, a crown
    return L;
  }
  function any3(leaves) { const list = leaves.map((a) => leaf(...a)), at = plate(any(...list), { bevel: 0.8 }); return at; }

  function body(c, tier) {
    const g = Math.min(5, Math.floor((tier - 1) / 5)), s = (tier - 1) % 5, M = METALS[g], L = [], P = (ramp, at, more) => L.push({ c: ramp, at, ...more });
    if (s === 4) P(c.c === 'ink' ? 'red' : c.c, thick(plate(poly([[-9, 3], [9, 3], [17, 25.5], [8.5, 23.6], [0, 25.8], [-8.5, 23.6], [-17, 25.5]]), { bevel: 1, more: (u, v) => { const k = (u / (6 + (v - 3) * 0.5)) * 3; return { d: Math.abs(k - Math.round(k)) < 0.1 ? -0.45 : -0.08 }; } }), 1.4), { z: -1 });
    if (c.id === 2 || c.id === 5) P(c.c, thick(both(plate(any(leaf(16.5, 11, 1.05, 10.5, 3.6), leaf(14, 14, 1.25, 9, 3.4), leaf(18.6, 7.6, 0.8, 9, 3)), { bevel: 1, more: (u, v) => ({ d: Math.abs((u * 0.5 - v * 0.87 + 60) % 3) < 0.35 ? -0.3 : 0 }) })), 1.4), { z: 0 });   // folded wings
    else {
      const tail = c.id === 3 ? [[6, 23], [15, 24], [20, 19], [19.5, 13]] : [[6, 22], [16, 22], [19.5, 16], [17.5, 9.5]];
      P(c.c, thick(plate(path(tail, 2.3), { bevel: 1, more: (u, v) => ({ d: Math.floor(v * 0.55) % 2 ? -0.16 : 0 }) }), 1.2), { z: 0 });
      if (c.id === 3) P(c.c, thick(plate(poly([[19.4, 5], [24, 12.6], [19.5, 11.4], [15, 12.6]]), { bevel: 1 }), 1), { z: 0 });
      if (c.id === 4) P('bronze', thick(plate((u, v) => 3.8 + 0.7 * Math.cos(6 * Math.atan2(v - 8, u - 17.4)) - Math.hypot(u - 17.4, v - 8), { bevel: 1 }), 1), { z: 0 });
    }
    P('paper', thick(both(plate(rect(2, 17, 7.8, 26, 1.6), { bevel: 0.9, more: (u, v) => ({ d: seam(v - 21, 0.35) ? -0.35 : 0 }) })), 1.4), { z: 1 });                       // legs
    P(s >= 2 ? M : c.c, thick(both(plate(rect(1.1, s >= 2 ? 21.8 : 23.4, 9.2, 28, 2), { bevel: 1, more: (u, v) => ({ d: seam(v - 26, 0.35) ? -0.45 : 0 }) })), 1.4), { z: 2 }); // boots
    P('paper', thick(both(plate(rect(9.6, 5.4, 14.2, 17, 2), { bevel: 0.9, more: (u, v) => ({ d: seam(v - 11.4, 0.35) ? -0.4 : 0 }) })), 1.2), { z: 1 });                       // arms
    P(c.c, thick(both(plate(disc(12, 18, 2.9), { bevel: 1 })), 1.2), { z: 2 });                                                                                                 // hands
    // the trunk is a notebook page: binding holes, a margin, ruled rows, and a light where its heart is
    P('paper', thick(plate(rect(-9.2, 2, 9.2, 20, 2.4), { bevel: 1, more: (u, v) => {
      if (Math.hypot(u + 6.6, ((v + 0.5) % 3.6) - 1.8) < 0.65) return { d: -0.8 };
      if (seam(u + 4.6, 0.3)) return { d: -0.4 };
      return { d: u > -3.4 && u < 7 && (v % 3.6) < 0.75 && v > 6 ? -0.34 : 0 };
    } }), 1.6), { z: 3 });
    P(c.c, thick(plate(disc(1.4, 9.4, 3.9), { bevel: 1, more: (u, v) => { const d = Math.hypot(u - 1.4, v - 9.4); return { d: d < 2.3 ? -0.5 : 0, lum: d < 1.7 ? (t) => 0.86 + 0.14 * Math.sin((TAU * t) / LOOP) : undefined }; } }), 1), { z: 4 });
    P(M, thick(plate(rect(-9.8, 16.4, 9.8, 19.4, 1), { bevel: 0.7, more: (u) => ({ d: Math.abs(Math.abs(u) - 2.4) < 0.3 ? -0.5 : 0 }) }), 0.8), { z: 4 });                    // the belt
    if (s >= 3) P(M, thick(plate(path([[-8, 4], [1.4, 14.6], [8, 4]], 1.3), { bevel: 0.7 }), 0.8), { z: 4 });                                                                   // a chest band
    if (s >= 1) P(M, thick(both(plate(rect(7.6, 2.2, 16, 8.8, 3), { bevel: 1.1, cx: 12, curl: 0.08, more: (u, v) => ({ d: seam(v - 6.6, 0.35) ? -0.45 : 0 }) })), 1.2), { z: 5 }); // shoulders
    return L;
  }
  // The effect behind a figure that is worked out as parts: laurel or ring
  function aura(b) {
    if (b <= 2) {
      const leaves = [], R = 25;
      for (let i = 0; i < 6; i++) for (const side of [-1, 1]) { const a = 1.24 - i * 0.4 - (side > 0 ? 0 : 0.16), w = a - Math.PI / 2 + side * 0.62; leaves.push([R * Math.cos(a) + 3 * Math.cos(w), 1 + R * Math.sin(a) + 3 * Math.sin(w), w, 3.7, 1.55]); }
      const L = leaves.map((l) => leaf(...l)), stem = path(arc(0, 1, R, 1.5, -0.95, 14), 0.5);
      return [{ c: ['gold', 'metal', 'bronze'][b], z: -3, at: thick(both(plate(any(stem, ...L), { bevel: 0.6, more: (u, v) => { for (const [x, y, a] of leaves) { const s = -(u - x) * Math.sin(a) + (v - y) * Math.cos(a), k = (u - x) * Math.cos(a) + (v - y) * Math.sin(a); if (Math.abs(k) < 2.8 && Math.abs(s) < 0.28) return { d: -0.4, lum: (t) => pulse(v / 56, 1 - t / LOOP, 0.16) }; } return { d: 0 }; } })), 1.2) }];
    }
    if (b === 3) {
      const R = 27;
      return [{ c: 'orange', z: -3, at: thick(plate((u, v) => 1.9 - Math.abs(Math.hypot(u, v - 1) - R), { bevel: 0.7, more: (u, v) => { const q = Math.atan2(v - 1, u) / TAU + 0.5, k = q * 24; if (Math.abs(k - Math.round(k)) < 0.05) return { d: -0.5 }; return Math.abs(Math.hypot(u, v - 1) - R) < 0.5 ? { d: -0.5, lum: (t) => 0.15 + Math.max(pulse(q, t / LOOP, 0.14), pulse(q, t / LOOP + 0.5, 0.14)) } : { d: 0 }; } }), 1.2) }];
    }
    return [];
  }
  const GLINTS = { 0: [[21, -21, 0.1], [-23, 4, 0.55]], 1: [[-21, -21, 0.3], [23, 8, 0.7]], 2: [[21, -20, 0.5]], 3: [[24, -13, 0.2], [-22, 16, 0.7]], 4: [[21, -22, 0.05], [-22, -12, 0.4], [23, 2, 0.72]], 5: [[21, -20, 0.3]] };

  /* ---------- Medals, the podium, the flame ---------- */
  const DIGIT = { gold: [[-1.6, -2.4], [0.2, -3.8], [0.2, 3.8]], silver: [[-2.1, -2.2], [0, -3.8], [2.1, -2], [-2.1, 3.8], [2.4, 3.8]], bronze: [[-2, -3.8], [2, -3.8], [0, -0.6], [2.2, 1.6], [0, 3.8], [-2.2, 3]] };
  function medal(kind) {
    const c = { gold: 'gold', silver: 'metal', bronze: 'bronze' }[kind], one = path(DIGIT[kind], 0.8), CY = 6;
    return [
      { c: 'orange', z: 0, at: thick(both(plate(poly([[1.2, -7], [6.4, -20], [12.6, -20], [6.6, -3]]), { bevel: 0.8, more: (u, v) => ({ d: seam(u - 5.6 + (v + 8) * 0.44, 0.45) ? -0.42 : 0 }) })), 1.2) },
      { c, z: 1, at: thick(plate(disc(0, CY, 12), { bevel: 1.5, cy: CY, more: (u, v) => { const d = Math.hypot(u, v - CY), e = one(u, (v - CY)); if (Math.abs(d - 9) < 0.5) return { d: -0.5 }; return { d: e > 0 && d < 8 ? -0.62 : e > -0.6 && d < 8 ? 0.2 : d < 8.5 ? 0.06 : 0 }; } }), 2.2) }
    ];
  }
  /* The podium: three blocks side by side, each with its place as a raised number. The global one is tall, its top in
   * its medal's metal, a rib for every step up; the daily one is a low block of plain paper. Both have the number carved
   * in that metal. Sizes in units of 2px. */
  const CUT = {                                              // the numbers, cut with a chisel: straight edges, sharp corners
    1: [[-2.8, -8], [1.2, -8], [2.6, -2.4], [2.6, 8], [-1.6, 8], [-1.6, -1.6]],
    2: [[-6.4, -8], [-2.4, -8], [-1.5, -4.8], [1.7, -4.8], [2.5, -8], [6.4, -8], [5, -0.8], [-1, -0.8], [-1, 8], [-5, 8], [-5, -1.4]],
    3: [[-8.4, -8], [-4.6, -8], [-3.8, -4.8], [-2, -4.8], [-1.6, -8], [1.8, -8], [2.1, -4.8], [3.9, -4.8], [4.6, -8], [8.4, -8], [7, -0.8], [-3, -0.8], [-3, 8], [-7, 8], [-7, -1.4]]
  };
  const TALL = { 1: 50, 2: 38, 3: 29 }, LOW = { 1: 26, 2: 21, 3: 17 };
  function stand(place, plain, half) {
    const H = (plain ? LOW : TALL)[place], deep = plain ? 2.5 : 4, lip = plain ? 0 : 3.5, ribs = plain ? 0 : 3 - place, metal = ['gold', 'silver', 'bronze'][place - 1];
    const y = -H + deep, back = deep * 1.2, k = (plain ? [1.1, 0.9, 0.72] : [1.5, 1.2, 1])[place - 1], cy = (y + lip - ribs * 3) / 2 - 0.5;   // k: a bigger block, a bigger number
    const number = poly(CUT[place].map(([u, v]) => [u * k, cy + v * k]));
    return [
      { c: plain ? 'page' : metal, z: 0, at: plate(poly([[-half + (place === 3 ? 0 : back), -H], [half - (place === 2 ? 0 : back), -H], [half, y + 1], [-half, y + 1]]), { bevel: 0.5, more: () => ({ n: [0, -0.5, 0.87], d: 0.08, edge: 0.05 }) }) },
      { c: 'page', z: 1, at: plate(rect(-half, y, half, 0.6, 0.6), { bevel: 0.9, more: (u, v) => { for (let i = 0; i < ribs; i++) if (Math.abs(v + 3 + i * 3) < 0.5 && Math.abs(u) < half - 4) return { d: -0.4 }; return { d: number(u, v) > -1.3 * Math.min(1, k) ? -0.3 : -0.04 }; } }) },
      ...(plain ? [] : [{ c: metal, z: 2, at: plate(rect(-half, y, half, y + lip, 0.8), { bevel: 0.9 }) }]),
      { c: metal, z: 3, at: thick(plate(number, { bevel: 9, slope: 1.4 }), plain ? 1.1 : 1.6) }   // in relief: two slopes meeting in a ridge, and a groove where it leaves the block
    ];
  }

  /* The streak's flame: orange round a core of paper. Three drawings of it take turns, like the pen loop. */
  function curve(pts, n = 5) {                               // a closed smooth line through the points
    const at = (i) => pts[(i + pts.length) % pts.length], out = [];
    for (let i = 0; i < pts.length; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
    return out;
  }
  const FLAME = [[1.5, -15], [3, -10], [7, -5.6], [9.8, 0], [10.4, 5.6], [7.6, 11.2], [0, 14], [-7.6, 11.2], [-10.4, 5.6], [-9.4, -0.4], [-7, -4.4], [-5, -1.6], [-3.4, -4.4], [-2.4, -10]];
  const CORE = [[0.8, -2.6], [3, 1.6], [5, 5.4], [3.8, 9.8], [0, 11.6], [-3.8, 9.8], [-5, 6], [-2.6, 2]];
  function flame(on, f) {
    const lick = (list, k) => curve(list.map(([u, v], i) => { const up = clamp((6 - v) / 20) * k; return [u + up * 2.4 * Math.sin(f * 2.1 + v * 0.22), v + (v < 0 ? up * 1.3 * Math.sin(f * 2.1 + i) : 0)]; }));
    return [
      { c: on ? 'orange' : 'page', z: 0, at: thick(plate(poly(lick(FLAME, 1)), { bevel: 1.5, curl: 0.05, cy: 4 }), 1) },
      { c: 'paper', z: 1, at: plate(poly(lick(CORE, 0.7)), { bevel: 1, curl: 0.06, cy: 6, more: on ? (u, v) => ({ lum: (t) => clamp(0.25 + (v - 2) / 12 + 0.15 * Math.sin((TAU * t) / LOOP * 2)) }) : undefined }) }
    ];
  }

  /* A day of the streak: fire in a well, printed in the same dither. The longer the streak was that day, the higher. */
  function ember(ctx, w, h, heat, seed, t, dark) {
    const img = ctx.createImageData(w, h), D = img.data, C = RAMP.orange[dark ? 'dark' : 'light'].map(rgb), tone = dark ? [C[1], [255, 91, 31], C[2], C[3]] : [C[1], C[2], C[2], C[3]];
    for (let x = 0; x < w; x++) {
      const top = heat * h + 4 * Math.sin(x * 0.2 + t * 2.1 + seed * 1.9) + 2.4 * Math.sin(x * 0.45 - t * 3.3 + seed * 4.3);
      for (let y = 0; y < h; y++) {
        const up = h - 1 - y, n = b8(x, y);
        if ((top - up) / 20 < n) continue;                   // it thins out over its last twenty cells
        const q = clamp(up / Math.max(1, top)) * 3, b = Math.floor(q), c = tone[Math.min(3, b + (q - b > n ? 1 : 0))], i = (y * w + x) * 4;
        D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ---------- Printing ---------- */
  // Works out what is in front at each cell: { w, h, cells: [i, k, nx, ny, nz, d, shadow, lum] }
  function solve(parts, w, h, z, ox, oy) {
    const vis = new Int8Array(w * h).fill(-1), hit = new Array(w * h), cells = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / z - ox, v = (y + 0.5) / z - oy;
      for (let k = parts.length - 1; k >= 0; k--) { const f = parts[k].at(u, v); if (f) { vis[y * w + x] = k; hit[y * w + x] = f; break; } }
    }
    const depth = (k) => parts[k].z ?? k;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, k = vis[i]; if (k < 0) continue;
      let sh = 1; const far = Math.max(2, Math.round(2.5 * z));
      for (let d = 1; d <= far && d <= x && d <= y; d++) { const j = vis[i - d * w - d]; if (j >= 0 && depth(j) > depth(k)) { sh = d < far * 0.75 ? 0.4 : 0.65; break; } }
      const f = hit[i]; cells.push([x, y, k, f.n[0], f.n[1], f.n[2], f.d, sh, f.lum]);
    }
    return { w, h, cells, ramps: parts.map((p) => p.c), z, ox, oy };
  }
  function print(ctx, S, t, dark, { bob = 0, glints = [], tint } = {}) {
    const img = ctx.createImageData(S.w, S.h), D = img.data, ramps = S.ramps.map((r) => ramp(r, dark)), quiet = S.ramps.map((r) => r === 'paper' || r === 'page'), back = S.ramps.map((r) => r === 'page');
    const put = (x, y, c) => { if (x < 0 || y < 0 || x >= S.w || y >= S.h) return; const i = (y * S.w + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
    const th = -2.3 + 0.5 * Math.sin((TAU * t) / LOOP), [lx, ly, lz] = unit([Math.cos(th) * 0.7, Math.sin(th) * 0.7, 0.55]);   // the light swings to and fro
    for (const [x, y0, k, nx, ny, nz, d, sh, lum] of S.cells) {
      const y = y0 + bob, dl = nx * lx + ny * ly + nz * lz;
      if (lum && lum(t) > b8(x, y)) { put(x, y, ramps[k][4]); continue; }
      const s = clamp((0.08 + 0.82 * Math.max(0, dl) + 0.3 * Math.max(0, 2 * dl * nz - lz) ** 12 + d) * sh);
      const q = dark ? (back[k] ? 0.1 + s * 0.4 : quiet[k] ? 0.14 + s * 0.62 : 0.18 + 0.82 * s) : quiet[k] ? 0.13 + 0.62 * (1 - s) : 0.36 + 0.64 * (1 - s);
      const lev = q * 4, b = Math.floor(lev), tone = Math.min(4, b + (lev - b > b4(x, y) ? 1 : 0));
      if (tone > 0) put(x, y, ramps[k][dark ? tone - 1 : 4 - tone]);
    }
    if (glints.length) {
      const r = ramp(tint, dark), near = dark ? r[2] : r[1], hot = dark ? r[3] : r[0];
      for (const [u, v, t0] of glints) { const q = (((t / LOOP - t0) % 1) + 1) % 1 / 0.24; if (q >= 1) continue; const a = Math.round(3.5 * S.z * Math.sin(Math.PI * q)), X = Math.round((u + S.ox) * S.z), Y = Math.round((v + S.oy) * S.z); for (let i = -a; i <= a; i++) { put(X + i, Y, Math.abs(i) < 2 ? hot : near); put(X, Y + i, Math.abs(i) < 2 ? hot : near); } }
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ---------- Elements ---------- */
  const band = (rank) => (!rank || rank > 1000 ? 6 : rank <= 3 ? rank - 1 : rank <= 10 ? 3 : rank <= 100 ? 4 : 5);
  const el = (cls, w, h, data) => `<canvas class="${cls}" width="${w}" height="${h}" aria-hidden="true" ${Object.entries(data).map(([k, v]) => `data-${k}="${v}"`).join(' ')}></canvas>`;
  const html = {
    portrait: ({ char, tier, rank }) => `<span class="portrait" data-band="${band(rank)}">${el('px-draw', 48, 48, { draw: 'portrait', char, tier })}</span>`,
    figure: ({ char, tier, rank }, { still, size = 128 } = {}) => el('px-draw figure', size, size, { draw: 'figure', char, tier, band: band(rank), ...(still ? { still: 1 } : {}) }),
    medal: (kind, big) => el('px-draw medal', big ? 80 : 40, big ? 104 : 52, { draw: 'medal', kind }),
    stand: (place, { plain, width = 118 } = {}) => el('px-draw stand', width, (plain ? LOW : TALL)[place] * 2, { draw: 'stand', place, ...(plain ? { plain: 1 } : {}) }),
    flame: (on) => el('px-draw flame', 64, 64, { draw: 'flame', ...(on ? { on: 1 } : { still: 1 }) }),
    ember: (heat, seed) => el('px-draw ember', 48, 64, { draw: 'ember', heat: heat.toFixed(2), seed })
  };
  const solved = new Map();
  function shape(cv, f = 0) {
    const d = cv.dataset, w = cv.width, h = cv.height;
    const c = CHARACTERS[(+d.char || 1) - 1] || CHARACTERS[0], tier = +d.tier || 1, g = Math.min(5, Math.floor((tier - 1) / 5));
    const key = [d.draw, c.id, d.draw === 'portrait' ? g : tier, d.band, d.kind, d.place, d.plain, d.on, f, w].join();   // a head only changes with its metal
    if (solved.has(key)) return solved.get(key);
    const lift = (list) => list.map((p) => ({ ...p, z: (p.z ?? 0) + 10 }));
    const S = d.draw === 'figure' ? solve([...aura(+d.band), ...body(c, tier), ...lift(head(c, g))], w, h, w / 64, 32, 32)
      : d.draw === 'portrait' ? solve(head(c, g), w, h, w / 46.6, 23.3, 32)
        : d.draw === 'medal' ? solve(medal(d.kind), w, h, w / 30, 14.4, 20.4)
          : d.draw === 'flame' ? solve(flame(!!d.on, f), w, h, w / 32, 15.6, 16.4)
            : solve(stand(+d.place, !!d.plain, w / 4), w, h, 2, w / 4, h / 2);
    solved.set(key, S); return S;
  }
  const TINT = ['gold', 'metal', 'bronze', 'orange', 'orange', 'orange'];
  function drawOne(cv, t) {
    const d = cv.dataset, dark = document.documentElement.dataset.theme === 'dark', live = d.draw === 'figure' && !d.still;
    if (d.draw === 'ember') { ember(cv.getContext('2d'), cv.width, cv.height, +d.heat, +d.seed, t, dark); return; }
    print(cv.getContext('2d'), shape(cv, d.on && !calm.matches ? Math.floor(t * 6) % 3 : 0), t, dark, d.draw === 'figure' ? { bob: live ? Math.round(Math.sin((TAU * t * 2) / LOOP + 0.6) * 0.9) : 0, glints: GLINTS[d.band] || [], tint: TINT[d.band] } : {});
    cv.dataset.drawn = dark ? 'dark' : 'light';
  }

  // Heads in a long list are drawn as they come into sight; whatever is in sight is drawn at once.
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); drawOne(e.target, 0.4); } }), { rootMargin: '400px 0px' }) : null;
  let timer = 0; const t0 = performance.now(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  function paint(root = document) {
    root.querySelectorAll('canvas[data-draw]').forEach((cv) => (seen && cv.dataset.draw === 'portrait' ? (seen.unobserve(cv), seen.observe(cv)) : drawOne(cv, 0.4)));
    clearInterval(timer);
    timer = setInterval(() => {
      const live = document.querySelectorAll('canvas:is([data-draw="figure"], [data-draw="flame"], [data-draw="ember"]):not([data-still])');
      if (!live.length) { clearInterval(timer); return; }
      if (document.hidden || calm.matches) return;
      const t = (performance.now() - t0) / 1000;
      live.forEach((cv, i) => { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) drawOne(cv, cv.dataset.draw === 'ember' ? t : t + i * 0.7); });   // each breathes in its own time
    }, 1000 / FPS);
  }

  return { CHARACTERS, band, paint, ...html };
})();
