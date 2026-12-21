import { ICON, solid, tubes, inPoly, rot, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS } from "./_page.js";

export const meta = { ...ICON, name: "State: offline", desc: "A paper plane folded from a notebook page flies up on a dashed trail, then stalls: the trail breaks, a small red cross marks the break and the plane dips its nose. It stays.",
  tags: ["ui", "icon", "state", "offline", "paper plane", "one-shot"], duration: 1.2,
  options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], trail: ["#141311", "#4a4740", "#8f8a81", "#c9c4bb", "#e8e4dc"], ...PAGE_OPTS, seed: 1 } };

// Seen from above and behind: the near wing (lit), the far wing (in shade) and the fold between them.
const WING = [[19, -3], [-15, -17], [-7, -1]], FAR = [[19, -3], [-7, -1], [-13, 11]];
const fly = (u) => [-28 + 36 * u, 24 - 34 * u + 8 * u * (1 - u)];                 // the climb, as a function of 0..1

export function draw(p, t, o) {
  const C = fit(o.palette, 5), P = fit(o.paper, 5), T = fit(o.trail, 5);
  const u = ease.outQuart(seg(t, 0, 0.42)), stall = ease.outBack(seg(t, 0.5, 0.8), 1.6);
  const [px, py] = fly(u), a = -0.2 + 0.6 * stall, dy = 5 * stall;
  // the trail: dashes behind the plane, ending where it stalled
  for (let i = 0; i < 40; i++) {
    const v = i / 30;
    if (v > Math.min(u - 0.36, 0.42)) break;
    if (i % 3 === 2) continue;                                                   // dashes, with gaps
    const [x, y] = fly(v);
    p.dot(Math.round(x), Math.round(y), T[1], 1); p.dot(Math.round(x) + 1, Math.round(y), T[2], 1);
  }
  const L = rot(a, 0, 0), at = (x, y) => L(x - px, y - py - dy);
  const wing = inPoly(WING), keel = inPoly(FAR);
  solid(p, P, (x, y) => { const [q, r] = at(x, y); return wing(q, r) || keel(q, r); }, [px - 20, py + dy - 20, px + 20, py + dy + 20], {
    face: (x, y, rim) => {
      const [q, r] = at(x, y);
      const d = Math.abs((r + 3) * 26 - (q - 19) * 2) / Math.hypot(26, 2);        // distance to the fold
      if (d < 0.7 && q > -7 && q < 18) return P[0];
      if (keel(q, r) && !wing(q, r)) return P[1];
    } });
  const x = ease.outBack(seg(t, 0.58, 0.7), 2.4);
  if (x > 0) { const [cx, cy] = fly(0.48), r = 3.4 * x; tubes(p, C, [[cx - r, cy - r, cx + r, cy + r], [cx + r, cy - r, cx - r, cy + r]], 3.2); }
}
