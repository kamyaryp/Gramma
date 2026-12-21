import { ICON, tubes, cut, glint, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS, page } from "./_page.js";

export const meta = { ...ICON, name: "State: done", desc: "A notebook page settles, then the teacher's green tick is written across it in one stroke and sparkles. The marked page stays.",
  tags: ["ui", "icon", "state", "done", "notebook", "one-shot"], duration: 1.15, options: { palette: ["#0b3a20", "#16613a", "#1e7a46", "#3fa86b", "#bfe9cf"], ...PAGE_OPTS, seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), s = ease.outBack(seg(t, 0, 0.26), 1.6);
  if (s <= 0) return;
  page(p, o, { a: -0.07, oy: 10 * (1 - s), write: [0.85, 0.6, 0.9, 0.45] });
  tubes(p, C, cut([[-13, 4], [-4, 13], [19, -13]], ease.outQuart(seg(t, 0.28, 0.56))), 8, { hot: t > 0.56 && t < 0.62 });
  for (const [x, y, t0] of [[22, -20, 0.6], [-21, -6, 0.66], [23, 10, 0.72]]) glint(p, C, x, y, seg(t, t0, t0 + 0.3), 4);
}
