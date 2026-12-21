import { ICON, solid, tubes, inPoly, rrect, glint, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: course done", desc: "A graduation cap drops in and lands with a bounce; its orange tassel swings and settles, and glints spark round it. It stays.",
  tags: ["ui", "icon", "state", "course", "graduation", "one-shot"], duration: 1.4,
  options: { palette: ["#141311", "#3a3833", "#4a4740", "#6b665e", "#9a958b"], tassel: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"],
    glint: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], seed: 1 } };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), T = fit(o.tassel, 5), Gl = fit(o.glint, 5);
  const s = ease.outBack(seg(t, 0, 0.3), 1.8);
  if (s <= 0) return;
  const y = -22 * (1 - s) + 2;
  // the cap, then the board's thickness, then its top
  solid(p, C, (x, yy) => rrect(-15, -6 + y, 15, 12 + y, 5)(x, yy) && yy > -6 + y, [-15, -6 + y, 15, 12 + y], { face: (x, yy, rim) => (!rim && yy > 8 + y ? C[1] : undefined) });
  const top = (dy) => inPoly([[0, -20 + y + dy], [28, -9 + y + dy], [0, 2 + y + dy], [-28, -9 + y + dy]]);
  solid(p, C, top(3), [-28, -20 + y, 28, 5 + y], { shadow: false, face: () => C[1] });
  solid(p, C, top(0), [-28, -20 + y, 28, 2 + y], { shadow: false, face: (x, yy, rim) => (rim ? undefined : (x + (yy - y) * 1.3 < -14 ? C[3] : C[2])) });
  // the tassel: from the button along the board, over the edge, hanging and swinging
  const sw = seg(t, 0.3, 1.1), ang = 0.55 * Math.sin(sw * Math.PI * 3) * (1 - sw) ** 1.5 * (sw > 0 ? 1 : 0);
  const hx = 18, hy = -5 + y, len = 15;
  const ex = hx + Math.sin(ang) * len, ey = hy + Math.cos(ang) * len;
  tubes(p, T, [[0, -9 + y, hx, hy], [hx, hy, ex, ey]], 2.4, { shadow: false });
  tubes(p, T, [[ex - Math.sin(ang) * 6, ey - Math.cos(ang) * 6, ex + Math.sin(ang) * 2, ey + Math.cos(ang) * 2]], 5);
  tubes(p, T, [[0, -9.01 + y, 0, -9 + y]], 5, { shadow: false });
  for (const [x, yy, t0] of [[-24, -20, 0.36], [26, -22, 0.44], [-20, 18, 0.52]]) glint(p, Gl, x, yy, seg(t, t0, t0 + 0.32), 4);
}
