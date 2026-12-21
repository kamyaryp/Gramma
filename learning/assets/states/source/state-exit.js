import { ICON, stroke, strokes, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: left", desc: "A doorway is drawn, then an arrow slides out through it to the left; the doorway and arrow stay.",
  tags: ["ui", "icon", "state", "exit", "one-shot"], duration: 1.0,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], arrow: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), A = fit(o.arrow, 5);
  stroke(p, C, [[1, -8], [1, -11], [11, -11], [11, 11], [1, 11], [1, 8]], ease.outQuart(seg(t, 0.03, 0.38)), 2);
  const go = ease.outQuart(seg(t, 0.36, 0.7)), x = 8 - 18 * go;
  if (go <= 0) return;
  strokes(p, A, [[[[8, 0], [x, 0]], 1], [[[x + 5, -5], [x, 0], [x + 5, 5]], 1]], 3, t > 0.7 && t < 0.76);
}
