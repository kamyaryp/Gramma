import { HOLO, HOLO_OPTS, holo, pageShape, stroke, disc, move, ease, seg, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: question", desc: "A hologram notebook page with a big orange question mark over it, written in after the page. The mark hops once a loop.",
  tags: ["ui", "icon", "state", "question", "hologram", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], page: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], ...HOLO_OPTS } };

const HOOK = [...Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.05 + 1.35 * (i / 9)); return [2 + 8 * Math.cos(a), -7 + 8 * Math.sin(a)]; }), [3, 3], [3, 7]];
export function draw(p, t, o) {
  const pg = pageShape({ write: [0.7, 1, 0.4, 0.9, 0.6] });
  holo(p, t, o, (L, ti) => {
    const q = L / 2.4, hop = -Math.round(3 * Math.sin(Math.PI * seg(q, 0.08, 0.28)));
    return [
      { ...pg, C: o.page, dim: true },
      { ins: move(stroke(HOOK, 3.4, ease.outQuart(seg(ti, 0.45, 0.72))), 0, hop), C: o.palette, from: 0.45 },
      { ins: move(disc(3, 14, 3), 0, hop), C: o.palette, from: 0.68 },
    ];
  });
}
