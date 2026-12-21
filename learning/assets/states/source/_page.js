// The notebook page as the state icons share it: its palettes, and the page itself from options.
import { fit, sheet } from "./_state.js";
import { hex } from "../../core/index.js";
export const PAGE_OPTS = {
  paper: ["#3a352d", "#cfc8b9", "#f6f2e8", "#fffdf8", "#ffffff"],
  rule: "#d9d2c5", margin: "#eea79b", ink: "#55514a",
};
const PEN_HEX = {
  eraser: ["#4a0f1f", "#b4475f", "#e57b8f", "#f7a9b7", "#ffe0e6"], metal: ["#2a2a2a", "#7d7d7d", "#b3b3b3", "#dcdcdc", "#ffffff"],
  body: ["#4d1a04", "#b8410f", "#ff5b1f", "#ff8f5e", "#ffe0d0"], wood: ["#3d2410", "#9c6a38", "#d4a066", "#ecc393", "#fbe3c4"],
  lead: ["#141311", "#2e2c29", "#4a4740", "#625d55", "#8f8a81"],
};
export const PEN = Object.fromEntries(Object.entries(PEN_HEX).map(([k, v]) => [k, fit(v, 5)]));
export const page = (p, o, extra = {}) => sheet(p, fit(o.paper, 5), { rule: hex(o.rule), margin: hex(o.margin), ink: hex(o.ink), ...extra });
