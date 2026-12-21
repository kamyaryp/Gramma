import { ICON, tubes, solid, cut, arcPts, ticks, fit, seg, ease } from "./_state.js";

export const meta = { ...ICON, name: "State: locked", desc: "A padlock drops in, its open shackle snaps down into the body with a click and the keyhole lights orange. The lock stays.",
  tags: ["ui", "icon", "state", "locked", "expired", "one-shot"], duration: 1.05,
  options: { palette: ["#141311", "#4a4740", "#625d55", "#8f8a81", "#c9c4bb"], key: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], seed: 1 } };

const rrect = (x0, y0, x1, y1, r) => (x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return Math.hypot(x - cx, y - cy) <= r;
};

export function draw(p, t, o) {
  const C = fit(o.palette, 5), K = fit(o.key, 5);
  const fall = ease.outBack(seg(t, 0, 0.24), 1.6);
  if (fall <= 0) return;
  const oy = -14 * (1 - fall);
  const drop = 9 * (1 - ease.outBack(seg(t, 0.32, 0.5), 2.4));
  // shackle behind the body
  const sh = [[-11, 4 + oy], ...arcPts(0, -8 + oy - drop, 11, Math.PI, Math.PI * 2, 16).map(([x, y], i, a) => [x, y]), [11, 4 + oy - drop]];
  sh[0] = [-11, 2 + oy - drop];
  tubes(p, C, cut([[-11, 4 + oy - drop], ...sh.slice(1)], 1), 6);
  // body
  const body = rrect(-19, -2 + oy, 19, 26 + oy, 5);
  const lit = seg(t, 0.5, 0.62), key = lit > 0;
  solid(p, C, body, [-19, -2 + oy, 19, 26 + oy], {
    face: (x, y) => {
      const kx = x, ky = y - (11 + oy);
      const inHole = Math.hypot(kx, ky + 1) < 3.6 || (Math.abs(kx) < 1.6 && ky > 0 && ky < 8);
      const ring = Math.hypot(kx, ky + 1) < 4.8 || (Math.abs(kx) < 2.8 && ky > 0 && ky < 9.2);
      if (inHole) return key ? (lit < 1 ? K[4] : ky < 0 ? K[3] : K[2]) : C[0];
      if (ring) return key ? K[0] : C[1];
      if (Math.abs(y - (20 + oy)) < 0.5 && Math.abs(x) < 14) return C[1];   // a seam across the body
    },
  });
  ticks(p, C, 0, -8 + oy, 18, seg(t, 0.5, 0.82), 2, Math.PI * 1.12);
  ticks(p, C, 0, -8 + oy, 18, seg(t, 0.5, 0.82), 2, -Math.PI * 0.12);
}
