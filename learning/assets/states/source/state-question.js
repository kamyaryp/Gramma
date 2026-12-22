import { DITHER, DITHER_OPTS, dither, page, tube, ball, move, ease, seg } from "./_dither.js";

export const meta = { ...DITHER, name: "State: question", desc: "A handed-in neutral notebook page in dither with a big round orange question mark over it, written in after the page. The mark hops once a loop.",
  tags: ["ui", "icon", "state", "question", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const HOOK = [...Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.05 + 1.35 * (i / 9)); return [2 + 8 * Math.cos(a), -7 + 8 * Math.sin(a)]; }), [3, 3], [3, 7]];
export function draw(p, t, o) {
  const pg = page({ write: [0.7, 1, 0.4, 0.9, 0.6] });
  dither(p, t, o, (L, ti) => {
    const hop = -Math.round(3 * Math.sin(Math.PI * seg(L / 2.4, 0.08, 0.28)));
    return [
      { ...pg, dim: true },
      { ...move(tube(HOOK, 3.8, ease.outQuart(seg(ti, 0.3, 0.66))), 0, hop), main: true },
      { ...move(ball(3, 14, 3.3), 0, hop), from: 0.55 },
    ];
  }, null, { z: 1.15, x: 0, y: 1 });
}
