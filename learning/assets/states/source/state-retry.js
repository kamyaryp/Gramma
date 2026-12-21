import { DITHER, DITHER_OPTS, dither, page, tube, pencil, or, seg, rand, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: retry", desc: "A notebook page in red dither with the teacher's round cross on it; a pencil, eraser down, scrubs over the cross until it crumbles away, then the cross comes back.",
  tags: ["ui", "icon", "state", "retry", "dither", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...DITHER_OPTS } };

const X0 = 2, Y0 = 6;
const A = tube([[X0 - 7, Y0 - 7], [X0 + 7, Y0 + 7]], 2.6), B = tube([[X0 + 7, Y0 - 7], [X0 - 7, Y0 + 7]], 2.6);
const CROSS = { ins: or(A.ins, B.ins), normal: (u, v) => (A.ins(u, v) ? A : B).normal(u, v) };
// from the eraser (the tip, down here) up: the eraser, the metal ring, the body
const band = (t) => (t < 0.16 ? 0.1 : t < 0.24 ? (Math.floor(t * 70) % 2 ? 0.25 : -0.25) : 0);
export function draw(p, t, o) {
  const pg = page({ x0: -19, x1: 11, write: [1, 0.6, 0.9, 0.4, 0.7] });
  dither(p, t, o, (L) => {
    const q = L / 2.4, scrub = q > 0.15 && q < 0.65, dx = scrub ? Math.round(3.5 * Math.sin((TAU * 3 * (q - 0.15)) / 0.5)) : 0, lift = scrub ? 0 : -3;
    const out = 0.85 * seg(q, 0.15, 0.6) * (q < 0.68 ? 1 : 0), gone = (u, v) => rand(9, Math.floor(u * 0.5), Math.floor(v * 0.5)) < out;
    const tip = [X0 + 2 + dx, Y0 + lift], top = [X0 + 17 + dx, Y0 - 23 + lift];
    return [
      { ...pg, dim: true },
      { ...CROSS, hide: gone, main: true },
      { ...pencil(tip[0], tip[1], top[0], top[1], 3.6, { tip: 0.001, band }), from: 0.45 },
    ];
  });
}
