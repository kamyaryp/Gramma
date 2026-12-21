import { HOLO, HOLO_OPTS, holo, inPoly, stroke, move, or, seg, TAU } from "./_holo.js";

export const meta = { ...HOLO, name: "State: offline", desc: "A hologram paper plane hangs in the air; its dashed flight path runs back to a red cross where the line was cut. The cross blinks.",
  tags: ["ui", "icon", "state", "offline", "hologram", "loop"], options: { palette: ["#4d0f08", "#962618", "#c03221", "#e0604c", "#ffd2c9"], plane: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], ...HOLO_OPTS } };

const NEAR = [[22, -16], [-10, -10], [3, -3]], FAR = [[22, -16], [3, -3], [1, 6]];
// the flight path: dashes along a curve from the cross up to the plane's tail
const PATH = Array.from({ length: 13 }, (_, i) => { const k = i / 12; return [-22 + 24 * k, 18 - 20 * k + 6 * Math.sin(Math.PI * k)]; });
export function draw(p, t, o) {
  holo(p, t, o, (L) => {
    const lift = Math.sin(TAU * (L / 2.4) * 2) * 1.2, march = Math.floor(L * 10) % 3;
    const dashes = or(...PATH.slice(0, -1).map((a, i) => (i + march) % 3 === 2 || i < 4 ? () => false : stroke([a, PATH[i + 1]], 0.9)));
    const on = !(L > 1.3 && L < 1.5);
    return [
      { ins: dashes, C: o.plane, dim: true, from: 0.3 },
      { ins: move(inPoly(FAR), 0, lift), C: o.plane, dim: true },
      { ins: move(inPoly(NEAR), 0, lift), C: o.plane },
      { ins: on ? or(stroke([[-19, 4], [-11, 12]], 1.8), stroke([[-11, 4], [-19, 12]], 1.8)) : () => false, C: o.palette, from: 0.55, main: true },
    ];
  });
}
