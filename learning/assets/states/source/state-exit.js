import { DITHER, DITHER_OPTS, dither, page, pencil, move, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: exit", desc: "A half-written neutral test page in dither with a round orange pencil lifted off it: the test can be left. The pencil hovers.",
  tags: ["ui", "icon", "state", "exit", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const PEN = pencil(18, -18, -4, 4, 4.2);
export function draw(p, t, o) {
  const pg = page({ x0: -18, x1: 12, write: [1, 0.8, 1, 0.35, 0] });
  dither(p, t, o, (L) => {
    const d = 2 + Math.sin(TAU * (L / 2.4)) * 1.5;
    return [
      { ...pg, dim: true },
      ...PEN.map((P) => move(P, d, -d)),
    ];
  }, null, { z: 1.1, x: -3, y: 2 });
}
