import { ICON, stroke, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: offline", desc: "The signal arcs light up from the dot outward, then a red pen line cuts across them and they dim; the cut signal stays.",
  tags: ["ui", "icon", "state", "offline", "one-shot"], duration: 1.1,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], cut: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], seed: 1 } };

const CX = 0, CY = 8, A0 = -Math.PI * 0.76, A1 = -Math.PI * 0.24;

export function draw(p, t, o) {
  const C = fit(o.palette, 5), R = fit(o.cut, 5);
  const dim = seg(t, 0.62, 0.8);
  [4.5, 9.5, 14.5].forEach((r, i) => {
    const on = ease.outBack(seg(t, 0.06 + i * 0.12, 0.2 + i * 0.12));
    if (on <= 0) return;
    const body = C[2];
    p.arc(CX, CY, r + 1, 4.2, A0 - 0.08, A1 + 0.08, C[0]);
    p.arc(CX, CY, r, 2.2, A0, A1, (u, v) => (v > 0.5 && dim < 0.5 ? C[3] : body), Math.min(1, on));
  });
  if (t > 0.02) { p.circle(CX, CY, 2.4, C[0]); p.circle(CX, CY, 1.5, dim > 0.5 ? C[2] : C[3]); }
  stroke(p, R, [[-11, -9], [11, 12]], ease.outQuart(seg(t, 0.5, 0.68)), 3, t > 0.68 && t < 0.74);
}
