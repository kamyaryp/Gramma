import { ICON, strokes, ticks, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: error", desc: "Two quick strokes cross out the spot, the cross lands with a one-pixel shake and flicks four ticks; the cross stays.",
  tags: ["ui", "icon", "state", "error", "one-shot"], duration: 0.9, options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const land = seg(t, 0.42, 0.56), dx = land > 0 && land < 1 ? [1, -1, 1, 0][Math.floor(land * 4)] : 0;
  strokes(p, C, [[[[-7 + dx, -7], [7 + dx, 7]], ease.outQuart(seg(t, 0.04, 0.24))], [[[7 + dx, -7], [-7 + dx, 7]], ease.outQuart(seg(t, 0.22, 0.42))]], 3, t > 0.42 && t < 0.48);
  ticks(p, C, 0, 0, 10, seg(t, 0.44, 0.78), 4, -Math.PI / 4);
}
