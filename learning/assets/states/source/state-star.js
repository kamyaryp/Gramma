import { ICON, solid, glint, fit, seg, ease, WHITE } from "./_state.js";

export const meta = { ...ICON, name: "State: finished", desc: "A faceted gold star pops up with a white flash and catches the light; glints spark around it. The star stays.",
  tags: ["ui", "icon", "state", "finished", "star", "one-shot"], duration: 1.35,
  options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], seed: 1 } };

const inPoly = (pts) => (x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const star = (R, r, cy) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return [q * Math.cos(a), cy + q * Math.sin(a)]; });

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const s = ease.outBack(seg(t, 0.02, 0.36), 2.2);
  if (s > 0.05) {
    const R = 25 * s, cy = 2, inside = inPoly(star(R, R * 0.47, cy));
    const sweep = seg(t, 0.5, 0.9);                                // a band of light runs across the face
    solid(p, C, inside, [-R, cy - R, R, cy + R], {
      hot: t > 0.36 && t < 0.42,
      face: (x, y) => {
        const a = Math.atan2(y - cy, x), f = Math.floor(((a + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI / 5));
        const mid = -Math.PI / 2 + (f + 0.5) * (Math.PI / 5);
        const lit = -(Math.cos(mid) * -0.6 + Math.sin(mid) * -0.8) * -1 + (f % 2 ? -0.35 : 0.35);
        const band = sweep > 0 && sweep < 1 && Math.abs(x + y - (-60 + 120 * sweep)) < 3;
        if (band) return C[4];
        return lit > 0.55 ? C[4] : lit > 0.1 ? C[3] : lit > -0.4 ? C[2] : C[1];
      },
    });
  }
  for (const [x, y, t0] of [[24, -22, 0.4], [-26, -12, 0.48], [22, 18, 0.56], [-18, 25, 0.66]]) glint(p, C, x, y, seg(t, t0, t0 + 0.34), 4);
}
