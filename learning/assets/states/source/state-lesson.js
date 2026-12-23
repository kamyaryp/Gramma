import { DITHER, DITHER_OPTS, dither, plate, rect, poly, extrude, unit, seg, ease, rand, glint } from "./_dither.js";

export const meta = { ...DITHER, name: "State: loading a lesson", desc: "The lesson notebook lying open in its orange cover, neutral ruled pages and an orange ribbon down the spine: two leaves turn over, one after the other.",
  tags: ["ui", "icon", "state", "loading", "dither", "loop"], options: { palette: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...DITHER_OPTS } };

const W = 21, Y0 = -15, Y1 = 14, H = Y1 - Y0;
// what is written on a page: x runs out from the spine, y down from the top edge
function writing(left, x, y) {
  if (x > W - 0.5 || y < 0.5 || y > H - 0.5) return -0.18;                                     // the paper's edge
  let d = -0.42 * Math.max(0, 1 - x / 4.5);                                                    // it dips into the spine
  const at = left ? W - x : x - 2, out = left ? x - 3 : W - x;                                 // from where its lines start; room left
  if (Math.abs(at - 4.2) < 0.3) return d - 0.32;                                               // the margin line
  if (y > 3.4 && y < 5.2 && at > 6 && at < (left ? 12 : 14)) return d - 0.5;                   // the heading
  const k = Math.floor((y - 7.6) / 4.3), f = y - 7.6 - k * 4.3;
  if (k >= 0 && k < 5 && at > 6 && out > 1.5) {
    if (f > 0.5 && f < 1.8 && at < 6 + [9.5, 7, 10, 6, 8.5][(k + (left ? 2 : 0)) % 5] && rand(left ? 5 : 9, k, Math.floor(at / 1.5)) > 0.22) d -= 0.42;
    else if (f > 2.7 && f < 3.2) d -= 0.14;
  }
  if (Math.abs(at - 2.2) < 0.75 && k >= 0 && k < 5 && Math.abs(f - 1.2) < 0.75) d -= 0.6;      // a hole by each row
  return d;
}
const sheet = (left) => extrude({ at(u, v) {
  const x = left ? -u : u, y = v - Y0;
  if (x < 0.3 || x > W || y < 0 || y > H) return;
  return { n: unit([(left ? 0.5 : -0.5) * Math.max(0, 1 - x / 6), 0, 1]), d: writing(left, x, y), lum: 0 };
} }, 1.5, { layered: (k) => (k % 1 ? -0.3 : 0.1) });
// a leaf turned a (0 lying on the right page, 1 on the left)
function leaf(a) {
  const c = Math.cos(a * Math.PI), s = Math.sin(a * Math.PI), left = c < 0, w = Math.max(0.9, Math.abs(c) * W);
  return { at(u, v) {
    const q = (left ? -u : u) / w;
    if (q < 0 || q > 1) return;
    const lift = Math.sin(q * Math.PI * 0.5) * s, top = Y0 - 6.5 * lift, y = ((v - top) / (H + 4 * lift)) * H;
    if (y < 0 || y > H) return;
    return { n: unit([(left ? 0.9 : -0.9) * s, -0.25 * s, Math.abs(c) + 0.35]), d: writing(left, q * W, y) + (q > 0.95 ? 0.3 : 0.14 * s), lum: 0 };
  } };
}
export function draw(p, t, o) {
  dither(p, t, o, (L) => {
    const f = L / 2.4, turns = [seg(f, 0.06, 0.52), seg(f, 0.48, 0.94)].filter((k) => k > 0 && k < 1);
    return [
      { ...extrude(plate(rect(-23.6, -17.4, 23.6, 17, 1.6), { bevel: 1.1, more: (u) => ({ d: Math.abs(Math.abs(u) - 1.6) < 0.4 ? -0.4 : 0 }) }), 2.5), main: true, from: 0.04 },
      { ...sheet(true), dim: true, z: 1 }, { ...sheet(false), dim: true, z: 1 },
      { ...extrude(plate(poly([[-1.5, -16.6], [1.5, -16.6], [1.5, 23], [0, 21], [-1.5, 23]]), { bevel: 0.6 }), 1), z: 2, from: 0.3 },
      ...turns.map((k, i) => ({ ...leaf(ease.inOutCubic(k)), dim: true, z: 3 + i })),
    ];
  }, (p, L, ti, T) => glint(p, T, 22, -17, seg(L / 2.4, 0.4, 0.58)), { z: 1.05, x: 0, y: -1 });
}
