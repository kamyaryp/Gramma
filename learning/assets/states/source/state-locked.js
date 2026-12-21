import { ICON, ticks, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: locked", desc: "A padlock's open shackle drops into the body and clicks shut, the keyhole lights orange; the lock stays.",
  tags: ["ui", "icon", "state", "locked", "expired", "one-shot"], duration: 1.0,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], key: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), K = fit(o.key, 5);
  const appear = ease.outBack(seg(t, 0, 0.22));
  if (appear <= 0) return;
  const drop = 5 * (1 - ease.outBack(seg(t, 0.3, 0.5), 2.2));
  // shackle: a U of 2px band behind the body
  p.arc(0, -3 - drop, 7, 4, Math.PI, Math.PI * 2, C[0]);
  p.arc(0, -3 - drop, 6, 2, Math.PI + 0.05, Math.PI * 2 - 0.05, (u, v) => (v > 0.5 ? C[3] : C[2]));
  for (const x of [-6.5, 4.5]) { p.rect(x - 0.5, -3 - drop, 3, 4 + drop, C[0]); p.rect(x, -3 - drop, 2, 3 + drop, C[2]); }
  // body
  const h = 13 * Math.min(1, appear);
  p.rect(-9, 11 - h, 18, h, C[0]);
  p.rect(-8, 12 - h, 16, h - 2, C[2]);
  p.rect(-8, 12 - h, 16, 2, C[3]);
  // keyhole lights once it is shut
  const key = seg(t, 0.5, 0.62);
  if (key > 0 && h > 10) {
    p.circle(0, 4, 2.2, K[0]); p.circle(0, 4, 1.4, key < 1 ? K[4] : K[2]);
    p.rect(-0.5, 5, 1.5, 3, K[2]);
  }
  ticks(p, C, 0, -4, 9, seg(t, 0.5, 0.8), 2, Math.PI * 1.15);
  ticks(p, C, 0, -4, 9, seg(t, 0.5, 0.8), 2, -Math.PI * 0.15);
}
