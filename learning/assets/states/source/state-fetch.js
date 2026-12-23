import { DITHER, DITHER_OPTS, dither, page, bar, plate, rect, extrude, pulse, clamp, ease, lerp, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: fetching", desc: "The test being read: an orange reader bar with light in it glides down a neutral page and back; each answer it passes gets an orange mark, lost again on the way up.",
  tags: ["ui", "icon", "state", "loading", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const ROWS = [-10.6, -6, -1.4, 3.2, 7.8], TOP = -15.5, END = 14;
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const y = lerp(TOP, END, 0.5 - 0.5 * Math.cos((TAU * L) / 2.4)), base = page({ write: [0.62, 0.45, 0.66, 0.38, 0.55], code: false });
    // the light the bar throws on the paper on both sides of it
    const paper = { ...base, at(u, v) { const f = base.at(u, v), d = Math.abs(v - y) - 2.5; return f && d > 0 && d < 5 ? { ...f, d: f.d + 0.2 * (1 - d / 5), lum: d < 0.5 && Math.abs(u) < 14.5 ? 1 : f.lum } : f; } };
    // one mark per answer, set once the bar is past it
    const marks = ROWS.map((r) => { const k = ease.outCubic(clamp((y - r - 1.5) / 3)), h = 1.7 * k; return { ...(h > 0.3 ? plate(rect(10.2 - h, r - h, 10.2 + h, r + h, 0.5), { bevel: 0.6 }) : { at() {} }), z: 1, from: 0.3 }; });
    const cap = (s) => ({ ...extrude(plate(rect(s * 19 - 2.6, y - 4.4, s * 19 + 2.6, y + 4.4, 0.4), { bevel: 0.8, more: (u, v) => { const h = Math.hypot(u - s * 19, v - y); return { d: h < 0.9 ? -0.8 : h < 1.5 ? 0.2 : Math.abs(Math.abs(v - y) - 2.6) < 0.3 ? -0.4 : 0 }; } }), 1.8), neutral: true, z: 9, from: 0.3 });
    return [paper, ...marks,
      { ...extrude(bar([[-17, y], [17, y]], 2.4, { light: (q) => 0.45 + pulse(q, (L / 1.2) % 1, 0.2) }), 1.8), main: true, z: 8 }, cap(-1), cap(1)];
  }, undefined, { z: 1.12, x: 0, y: 0.5 });
}
