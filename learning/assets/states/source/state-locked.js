import { ICON, solid, tubes, rrect, arcPts, cut, ticks, fit, seg, ease } from "./_state.js";
import { PAGE_OPTS } from "./_page.js";

export const meta = { ...ICON, name: "State: locked", desc: "The notebook drops in closed, its orange strap swings across the cover and a small gold padlock clicks shut on it. The locked notebook stays.",
  tags: ["ui", "icon", "state", "locked", "notebook", "one-shot"], duration: 1.15,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], strap: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"],
    lock: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], ...PAGE_OPTS, seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), P = fit(o.paper, 5), S = fit(o.strap, 5), G = fit(o.lock, 5);
  const s = ease.outBack(seg(t, 0, 0.26), 1.6);
  if (s <= 0) return;
  const y = -12 * (1 - s);
  // the pages, seen along the right and bottom edges
  solid(p, P, rrect(-17, -21 + y, 21, 25 + y, 2), [-17, -21 + y, 21, 25 + y], { face: (x, yy, rim) => (!rim && (x > 15 || yy > 21 + y) && Math.round(x + yy) % 2 ? P[1] : undefined) });
  // the cover: spine on the left, a paper label
  const label = rrect(-6, -15 + y, 10, -4 + y, 1);
  solid(p, C, rrect(-21, -24 + y, 16, 22 + y, 3), [-21, -24 + y, 16, 22 + y], { shadow: false,
    face: (x, yy, rim) => {
      if (Math.abs(x + 14) < 0.6) return C[0];
      if (x < -14 && !rim) return C[1];
      if (label(x, yy)) { const e = !label(x - 1, yy) || !label(x + 1, yy) || !label(x, yy - 1) || !label(x, yy + 1); return e ? C[0] : Math.abs(yy - (-10.5 + y)) < 0.6 ? P[1] : P[2]; }
    } });
  // the strap swings across from the back, then the padlock clicks onto it
  const sw = ease.outQuart(seg(t, 0.3, 0.46));
  if (sw > 0) {
    const x0 = 23 - 19 * sw;
    solid(p, S, rrect(x0, 1 + y, 23, 9 + y, 2), [x0, 1 + y, 23, 9 + y], { face: (x, yy, rim) => (!rim && Math.abs(yy - (5 + y)) < 0.6 ? S[1] : undefined) });
  }
  const lk = ease.outBack(seg(t, 0.46, 0.58), 2.6);
  if (lk > 0) {
    const cx = 7, cy = 6 + y + 5 * (1 - lk), drop = 3 * (1 - ease.outBack(seg(t, 0.56, 0.66), 3));
    tubes(p, G, cut(arcPts(cx, cy - 3 - drop, 3.6, Math.PI, Math.PI * 2, 10)), 2.6);
    const body = rrect(cx - 6, cy - 3, cx + 6, cy + 7, 2);
    solid(p, G, body, [cx - 6, cy - 3, cx + 6, cy + 7], { face: (x, yy) => (Math.hypot(x - cx, yy - cy - 1) < 1.3 || (Math.abs(x - cx) < 0.6 && yy > cy && yy < cy + 4) ? G[0] : undefined) });
    ticks(p, G, cx, cy + 2, 8, seg(t, 0.6, 0.86), 2, Math.PI * 1.1);
    ticks(p, G, cx, cy + 2, 8, seg(t, 0.6, 0.86), 2, -Math.PI * 0.1);
  }
}
