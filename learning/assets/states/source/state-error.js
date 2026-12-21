import { ICON, ticks, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS, page } from "./_page.js";

export const meta = { ...ICON, name: "State: error", desc: "A written notebook page jolts and tears across; the lower half drops and tilts away, and red flicks spark from the tear. The torn page stays.",
  tags: ["ui", "icon", "state", "error", "notebook", "one-shot"], duration: 1.1, options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], ...PAGE_OPTS, seed: 1 } };

const tear = (u) => 2 + 2.6 * (2 * Math.abs(((u + 40) / 7) % 1 - 0.5) * 2 - 1) + 0.04 * u;

export function draw(p, t, o) {
  const C = fit(o.palette, 5), s = ease.outBack(seg(t, 0, 0.24), 1.6);
  if (s <= 0) return;
  const rip = seg(t, 0.36, 0.44), fall = ease.outBack(seg(t, 0.4, 0.72), 1.4);
  const jolt = rip > 0 && rip < 1 ? [1.5, -1.5, 1, 0][Math.floor(rip * 4)] : 0;
  const w = [0.9, 0.7, 0.85, 0.6, 0.8, 0.9, 0.5];
  const base = { x0: -17, y0: -26, x1: 17, y1: 22, write: w };
  if (t < 0.4) { page(p, o, { ...base, ox: jolt, oy: 10 * (1 - s) }); return; }
  page(p, o, { ...base, a: 0.1 * fall, ox: 2 * fall, oy: 6 * fall, keep: (u, v) => v > tear(u) + 0.9 });
  page(p, o, { ...base, a: -0.04 * fall, ox: jolt, keep: (u, v) => v < tear(u) - 0.9 });
  ticks(p, C, -19, 2, 3, seg(t, 0.42, 0.76), 2, Math.PI * 0.85);
  ticks(p, C, 19, 3, 3, seg(t, 0.42, 0.76), 2, -Math.PI * 0.15);
}
