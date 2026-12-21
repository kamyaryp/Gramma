import { ICON, glint, fit, seg, ease, WHITE } from "./_state.js";

export const meta = { ...ICON, name: "State: finished", desc: "A gold star pops up with a white flash, glints spark around it and its face catches the light; the star stays.",
  tags: ["ui", "icon", "state", "finished", "star", "one-shot"], duration: 1.3,
  options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], seed: 1 } };

function star(R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; pts.push([q * Math.cos(a), 1 + q * Math.sin(a)]); }
  return pts;
}

export function draw(p, t, o) {
  const C = fit(o.palette, 5);
  const s = ease.outBack(seg(t, 0.02, 0.36), 2.2);
  if (s > 0) {
    const flash = t > 0.36 && t < 0.42;
    p.poly(star(12.5 * s, 6 * s), C[0]);
    p.poly(star(11 * s, 5 * s), (x, y) => (flash ? WHITE : x + y < -3 ? C[3] : x + y < 3 ? C[2] : C[1]));
    if (!flash && s > 0.9) { p.px(-3, -3, C[4]); p.px(-2, -4, C[4]); p.px(-4, -2, C[3]); }
  }
  for (const [x, y, t0] of [[12, -11, 0.4], [-13, -6, 0.48], [11, 9, 0.56], [-9, 12, 0.66]]) glint(p, C, x, y, seg(t, t0, t0 + 0.34), 3);
}
