import { DITHER, DITHER_OPTS, dither, rect, poly, plate, extrude, move, pulse, ease, seg } from "./_dither.js";

export const meta = { ...DITHER, name: "State: nothing saved yet", desc: "A neutral notebook, hard cover and title plate, with an orange ribbon marker hanging out over its cover; light runs down the ribbon. Once a loop the ribbon lifts out of the notebook and drops back in.",
  tags: ["ui", "icon", "state", "saved", "bookmark", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const COVER = extrude(plate(rect(-16, -19, 13, 20, 2), { bevel: 1.1, more(u, v) {
  if (Math.abs(u + 10.5) < 0.35 || Math.abs(u + 9.3) < 0.25) return { d: -0.6 };                             // the hinge
  if (u < -10.5) return { d: Math.abs(((v + 60) % 6.5) - 3) < 0.4 ? -0.4 : Math.abs(((v + 60) % 6.5) - 3) < 1 ? 0.12 : 0 };
  const e = rect(-6.5, 7, 9.5, 15.5, 1)(u, v);                                                                // the title plate, low on the cover
  if (e > 0) return { d: e < 0.5 ? -0.5 : v > 9.4 && v < 10.7 && u > -4 && u < 5 ? -0.5 : v > 12 && v < 13 && u > -4 && u < 1.5 ? -0.4 : v > 12 && v < 13 && u > 3 && u < 7 ? -0.3 : 0.12 };
  const f = rect(-7.4, -16, 10.4, 17.2, 1.2)(u, v);                                                            // a line pressed into the cover
  if (f > 0 && f < 0.5) return { d: -0.3 };
  const c = 2 * (13 - u) + Math.min(v + 19, 20 - v);                                                          // the corner guards
  return { d: c < 6 ? 0.1 : c < 6.7 ? -0.45 : 0 };
} }), 3, { layered: (k) => (k === 3 ? -0.15 : Math.round(k * 2) % 2 ? 0.35 : 0) });
const SHAPE = poly([[-3.4, -26], [8.4, -26], [8.4, 5], [2.5, 0], [-3.4, 5]]);
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const w = L / 2.4, up = -5 * ease.inOutCubic(seg(w, 0.3, 0.48)) + 5 * ease.outBounce(seg(w, 0.56, 0.82));
    const ribbon = extrude(plate(SHAPE, { bevel: 1.2, more(u, v) {
      const q = (v + 26) / 31, x = Math.abs(u - 2.5);
      if (v > -1.5) return { d: 0 };
      if (x < 0.5) return { d: -0.5, lum: 0.2 + pulse(q, w * 2, 0.22) };
      if (x < 1.1) return { d: -0.4 };
      if (Math.abs(x - 4) < 0.22) return { d: Math.floor(v * 0.9 + 60) % 2 ? -0.4 : 0.1 };                    // the stitching
      return { d: Math.abs(v + 19) < 0.3 && up === 0 ? -0.4 : 0 };
    } }), 1.6);
    return [{ ...COVER, dim: true }, { ...move(ribbon, 0, up), main: true }];
  }, null, { z: 1.06, x: 0.6, y: 2 });
}
