import { HOLO, HOLO_OPTS, holo, pageShape, stroke, or, seg, rand, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: retry", desc: "A hologram notebook page with the teacher's red cross on it; a pencil, eraser down, scrubs over the cross and the cross flickers out row by row, then comes back.",
  tags: ["ui", "icon", "state", "retry", "hologram", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], page: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], pencil: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...HOLO_OPTS } };

const X0 = 2, Y0 = 6;   // the cross
export function draw(p, t, o) {
  const pg = pageShape({ x0: -19, x1: 11, write: [1, 0.6, 0.9, 0.4, 0.7] });
  holo(p, t, o, (L) => {
    const q = L / 2.4, scrub = q > 0.15 && q < 0.65, dx = scrub ? Math.round(3.5 * Math.sin(TAU * 3 * (q - 0.15) / 0.5)) : 0, lift = scrub ? 0 : -3;
    // while it scrubs, more and more of the cross crumbles away; then it is written back
    const out = 0.85 * seg(q, 0.15, 0.6) * (q < 0.68 ? 1 : 0), gone = (u, v) => rand(9, Math.floor(u * 0.5), Math.floor(v * 0.5)) < out;
    const cross = or(stroke([[X0 - 7, Y0 - 7], [X0 + 7, Y0 + 7]], 2.2), stroke([[X0 + 7, Y0 - 7], [X0 - 7, Y0 + 7]], 2.2));
    const tip = [X0 + 2 + dx, Y0 + lift], top = [X0 + 16 + dx, Y0 - 22 + lift], k = 0.16, ex = tip[0] + (top[0] - tip[0]) * k, ey = tip[1] + (top[1] - tip[1]) * k;
    return [
      { ...pg, C: o.page, dim: true },
      { ins: cross, hide: gone, C: o.palette, main: true },
      { ins: stroke([tip, [ex, ey]], 3.3), C: o.palette, dim: true, from: 0.5 },
      { ins: stroke([[ex, ey], top], 3.3), C: o.pencil, from: 0.5 },
    ];
  });
}
