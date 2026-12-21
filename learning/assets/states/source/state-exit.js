import { DITHER, DITHER_OPTS, dither, page, pencil, move, TAU } from "./_dither.js";

export const meta = { ...DITHER, name: "State: exit", desc: "A half-written test page in orange dither with a round pencil lifted off it: the test can be left. The pencil hovers.",
  tags: ["ui", "icon", "state", "exit", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

// the eraser end, the metal ring, the painted body, the sharpened wood and the lead
const band = (t) => (t < 0.12 ? 0.12 : t < 0.18 ? (Math.floor(t * 80) % 2 ? 0.25 : -0.25) : t < 0.76 ? 0 : t < 0.92 ? 0.2 : -0.5);
const PEN = pencil(22, -22, 1, -1, 3.8, { band });
export function draw(p, t, o) {
  const pg = page({ x0: -18, x1: 12, write: [1, 0.8, 1, 0.35, 0] });
  dither(p, t, o, (L) => {
    const d = 2 + Math.sin(TAU * (L / 2.4)) * 1.5;
    return [
      { ...pg, dim: true },
      { ...move(PEN, d, -d), main: true },
    ];
  });
}
