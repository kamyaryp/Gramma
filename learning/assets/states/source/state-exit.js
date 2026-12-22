import { DITHER, DITHER_OPTS, dither, page, pencil, move, pulse, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: exit", desc: "A half-written neutral test page with an orange pencil lifted off it: the test can be left. The pencil hovers, light running down the strip in its side.",
  tags: ["ui", "icon", "state", "exit", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const d = 2 + Math.sin(TAU * (L / 2.4)) * 1.5;
    return [
      page({ x0: -18, x1: 12, write: [1, 0.8, 1, 0.35, 0, 0] }),
      ...pencil(19, -19, -4, 4, 4.8, (q) => 0.4 + pulse(q, L / 2.4, 0.25)).map((P) => move(P, d, -d)),
    ];
  }, null, { z: 1.07, x: -3, y: 2 });
}
