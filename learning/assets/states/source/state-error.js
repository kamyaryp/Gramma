import { ICON, tubes, cut, ticks, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: error", desc: "Two quick strokes cross out the spot; the cross lands with a one-pixel shake and flicks four ticks. The cross stays.",
  tags: ["ui", "icon", "state", "error", "one-shot"], duration: 0.95, options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const land = seg(t, 0.42, 0.56), dx = land > 0 && land < 1 ? [2, -2, 1, 0][Math.floor(land * 4)] : 0;
  const segs = [...cut([[-15 + dx, -15], [15 + dx, 15]], ease.outQuart(seg(t, 0.04, 0.24))), ...cut([[15 + dx, -15], [-15 + dx, 15]], ease.outQuart(seg(t, 0.22, 0.42)))];
  tubes(p, C, segs, 9, { hot: t > 0.42 && t < 0.48 });
  ticks(p, C, 0, 0, 22, seg(t, 0.44, 0.8), 4, -Math.PI / 4);
}
