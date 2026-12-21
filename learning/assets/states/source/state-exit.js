import { ICON, tubes, cut, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: left", desc: "A doorway is drawn, then an arrow slides out through it to the left. The doorway and arrow stay.",
  tags: ["ui", "icon", "state", "exit", "one-shot"], duration: 1.0,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], arrow: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), A = fit(o.arrow, 5);
  tubes(p, C, cut([[2, -14], [2, -22], [22, -22], [22, 22], [2, 22], [2, 14]], ease.outQuart(seg(t, 0.03, 0.38))), 6);
  const go = ease.outQuart(seg(t, 0.36, 0.7)), x = 14 - 36 * go;
  if (go <= 0) return;
  tubes(p, A, [...cut([[14, 0], [x, 0]]), ...cut([[x + 10, -10], [x, 0], [x + 10, 10]])], 8, { hot: t > 0.7 && t < 0.76 });
}
