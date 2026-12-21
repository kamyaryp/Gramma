import { HOLO, HOLO_OPTS, holo, pageShape, stroke, inPoly, move, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: exit", desc: "A hologram notebook page with an orange pencil lifted off it, half written: the test can be left. The pencil hovers.",
  tags: ["ui", "icon", "state", "exit", "hologram", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], page: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], ...HOLO_OPTS } };

// the pencil, point down left: [eraser end, point]
const A = [21, -21], B = [0, 0];
export function draw(p, t, o) {
  const pg = pageShape({ x0: -18, x1: 12, write: [1, 0.8, 1, 0.35, 0] });
  holo(p, t, o, (L) => {
    const h = Math.sin(TAU * (L / 2.4)) * 1.5, d = 2 + h;
    const k = 0.72, mx = A[0] + (B[0] - A[0]) * k, my = A[1] + (B[1] - A[1]) * k;
    return [
      { ...pg, C: o.page, dim: true },
      { ins: move(stroke([A, [A[0] - 3, A[1] + 3]], 3.4), d, -d), C: o.page, from: 0.4 },
      { ins: move(stroke([[A[0] - 3.4, A[1] + 3.4], [mx, my]], 3.4), d, -d), detail: (u, v) => (Math.abs(u - d - (v + d) * -1 - 0.5) < 0.6 ? 2 : 0), C: o.palette, from: 0.4, main: true },
      { ins: move(inPoly([[mx - 2.6, my - 2.6], [mx + 2.6, my + 2.6], [B[0], B[1]]]), d, -d), C: o.page, from: 0.4 },
    ];
  });
}
