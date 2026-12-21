import { ICON, solid, inPoly, rot, glint, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS, page } from "./_page.js";

export const meta = { ...ICON, name: "State: all right", desc: "A marked page settles, then the teacher slaps a gold star sticker on it: it lands big, settles with a bounce and catches the light. It stays.",
  tags: ["ui", "icon", "state", "star", "sticker", "notebook", "one-shot"], duration: 1.35,
  options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...PAGE_OPTS, seed: 1 } };

const star = (cx, cy, R, r, a) => Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + a + (i * Math.PI) / 5, d = i % 2 ? r : R; return [cx + d * Math.cos(q), cy + d * Math.sin(q)]; });

export function draw(p, t, o) {
  const C = fit(o.palette, 5), P = fit(o.paper, 5), s = ease.outBack(seg(t, 0, 0.24), 1.6);
  if (s <= 0) return;
  page(p, o, { a: -0.06, ox: -4, oy: 6 + 10 * (1 - s), write: [0.9, 0.75, 0.85, 0.6, 0.9, 0.7] });
  const land = seg(t, 0.3, 0.52);
  if (land <= 0) return;
  const k = 1 + 0.7 * (1 - ease.outBack(land, 2.2)), a = 0.16 - 0.3 * (1 - land), cx = 7, cy = -8;
  const R = 13 * k, sweep = seg(t, 0.6, 0.95);
  const die = inPoly(star(cx, cy, R + 3, (R + 3) * 0.5, a)), gold = inPoly(star(cx, cy, R, R * 0.47, a));
  // the sticker's white die-cut edge, then the gold star, faceted and lit from the top left
  solid(p, [C[0], P[1], P[4], P[4], P[4]], die, [cx - R - 4, cy - R - 4, cx + R + 4, cy + R + 4], { face: (x, y) => (gold(x, y) ? undefined : P[4]) });
  const L = rot(a, cx, cy);
  solid(p, C, gold, [cx - R, cy - R, cx + R, cy + R], { shadow: false, hot: t > 0.52 && t < 0.57,
    face: (x, y) => {
      const [u, v] = L(x, y), q = Math.atan2(v - cy, u - cx), f = Math.floor(((q + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI / 5));
      const mid = -Math.PI / 2 + a + (f + 0.5) * (Math.PI / 5), lit = Math.cos(mid) * -0.6 + Math.sin(mid) * -0.8 + (f % 2 ? -0.35 : 0.35);
      if (sweep > 0 && sweep < 1 && Math.abs(x - cx + y - cy - (-44 + 88 * sweep)) < 2.5) return C[4];
      return lit > 0.55 ? C[4] : lit > 0.1 ? C[3] : lit > -0.4 ? C[2] : C[1];
    } });
  for (const [x, y, t0] of [[-22, -18, 0.56], [26, 14, 0.62], [-20, 20, 0.7]]) glint(p, C, x, y, seg(t, t0, t0 + 0.3), 4);
}
