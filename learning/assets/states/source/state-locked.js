import { HOLO, HOLO_OPTS, holo, rrect, ring, and, or, move, seg } from "./_holo.js";

export const meta = { ...HOLO, name: "State: locked", desc: "A hologram notebook held shut by a strap and a gold padlock. Now and then the lock is tried: it shakes and stays shut.",
  tags: ["ui", "icon", "state", "locked", "hologram", "loop"], options: { palette: ["#3d2404", "#8a5a0a", "#d9951a", "#ffc94a", "#fff3c4"], book: ["#141311", "#3a3833", "#625d55", "#8f8a81", "#c9c4bb"], strap: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], ...HOLO_OPTS } };

const BOOK = rrect(-16, -21, 13, 19, 2);
const bookDetail = (u, v) => (Math.abs(u + 11) < 0.6 ? 2 : (v > -15 && v < -8 && u > -6 && u < 8 && (Math.abs(v + 15) < 0.6 || Math.abs(v + 8.4) < 0.6 || Math.abs(u + 6) < 0.6 || Math.abs(u - 8) < 0.6)) ? 1 : 0);
export function draw(p, t, o) {
  holo(p, t, o, (L) => {
    const f = Math.round(L * 30), shake = f >= 40 && f < 48 ? (f % 2 ? 1 : -1) : 0;
    const lock = move(rrect(3, 4, 19, 17, 2), shake, 0), shackle = move(and(ring(11, 4, 5, 2.6), (u, v) => v < 4.5), shake, f >= 40 && f < 44 ? -1 : 0);
    const keyhole = (u, v) => { u -= shake; return Math.hypot(u - 11, v - 9) < 1.6 || (Math.abs(u - 11) < 0.6 && v > 9 && v < 13.5) ? 2 : 0; };
    return [
      { ins: BOOK, detail: bookDetail, C: o.book, dim: true },
      { ins: rrect(0, 6, 17, 13, 1), C: o.strap, dim: true, from: 0.35 },
      { ins: shackle, C: o.palette, from: 0.4 },
      { ins: lock, detail: keyhole, C: o.palette, from: 0.4 },
    ];
  });
}
