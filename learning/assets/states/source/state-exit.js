import { ICON, pencil, ticks, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS, PEN, page } from "./_page.js";

export const meta = { ...ICON, name: "State: left", desc: "A half-written test page settles, then the pencil is put down across it with a small bounce. The unfinished page stays.",
  tags: ["ui", "icon", "state", "exit", "pencil", "notebook", "one-shot"], duration: 1.05, options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...PAGE_OPTS, seed: 1 } };

export function draw(p, t, o) {
  const s = ease.outBack(seg(t, 0, 0.26), 1.6);
  if (s <= 0) return;
  page(p, o, { a: 0.05, ox: -3, oy: 10 * (1 - s), write: [0.9, 0.8, 0.55] });
  const d = ease.outBack(seg(t, 0.3, 0.6), 1.8);
  if (d <= 0) return;
  const lift = 16 * (1 - d), turn = 0.5 * (1 - d);
  const tip = [-2, 2], c = Math.cos(-0.95 - turn), sn = Math.sin(-0.95 - turn), L = 40;
  pencil(p, { ...PEN, body: fit(o.palette, 5) }, tip[0] + c * L + 6 * (1 - d), tip[1] + sn * L - lift, tip[0] + 6 * (1 - d), tip[1] - lift, 8);
  ticks(p, fit(o.palette, 5), tip[0], tip[1], 4, seg(t, 0.58, 0.85), 2, Math.PI * 0.75);
}
