import { ICON, tubes, solid, cut, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: offline", desc: "A cloud puffs up, then a red stroke cuts across it, opening a gap through the cloud. The cut cloud stays.",
  tags: ["ui", "icon", "state", "offline", "one-shot"], duration: 1.1,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], cut: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], seed: 1 } };

const S0 = [-22, -20], S1 = [22, 24];
const off = (x, y) => { const dx = S1[0] - S0[0], dy = S1[1] - S0[1]; return Math.abs((x - S0[0]) * dy - (y - S0[1]) * dx) / Math.hypot(dx, dy); };
const cloud = (s) => (x, y) => {
  x = (x + 1) / (s * 1.3); y = (y - 3) / (s * 1.3) + 4;
  return Math.hypot(x + 10, y - 7) <= 9 || Math.hypot(x - 3, y) <= 12 || Math.hypot(x - 13, y - 8) <= 8 || (x >= -14 && x <= 16 && y >= 7 && y <= 16 && (x > -10 || Math.hypot(x + 10, y - 12) <= 4) && (x < 12 || Math.hypot(x - 12, y - 12) <= 4));
};

export function draw(p, t, o) {
  const C = fit(o.palette, 5), R = fit(o.cut, 5);
  const s = ease.outBack(seg(t, 0.02, 0.36), 1.8);
  const k = ease.outQuart(seg(t, 0.5, 0.68)), reach = S0[1] + (S1[1] - S0[1]) * k;
  if (s > 0.05) {
    const c = cloud(s), inside = k > 0 ? (x, y) => c(x, y) && !(off(x, y) < 5.5 && y < reach + 4) : c;
    solid(p, C, inside, [-28, -18, 28, 22]);
  }
  tubes(p, R, cut([S0, S1], k), 6, { hot: t > 0.68 && t < 0.74 });
}
