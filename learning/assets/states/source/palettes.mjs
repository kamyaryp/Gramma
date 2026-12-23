// The state icons' palettes, light and dark. Half of each icon is neutral (the paper: the --line family, #d6d1c8) and
// half is one of the app's colours (styles.css): --right, --wrong, --flare, and gold. Each ramp runs outline,
// shadow, body, lit, highlight; a part prints in four tones of one ramp, as dither prints do.
const NEUTRAL = { light: ['#3a3833', '#6f6a61', '#948e84', '#b8b2a7', '#d6d1c8'], dark: ['#050505', '#6b665e', '#8f8a81', '#b8b2a7', '#ece8e1'] };
const GREEN = { light: ['#0b3a20', '#16613a', '#1e7a46', '#3fa86b', '#bfe9cf'], dark: ['#062012', '#2f8f58', '#6fd39a', '#a8ecc4', '#eafff2'] };
const RED = { light: ['#4d0f08', '#962618', '#c03221', '#e0604c', '#ffd2c9'], dark: ['#2a0703', '#c94a37', '#ff8a78', '#ffb8ab', '#fff0ec'] };
const ORANGE = { light: ['#4d1a04', '#b8410f', '#ff5b1f', '#ff8f5e', '#ffe0d0'], dark: ['#2a0e02', '#d9480f', '#ff7a45', '#ffa477', '#fff0e8'] };
const GOLD = { light: ['#3d2404', '#8a5a0a', '#d9951a', '#ffc94a', '#fff3c4'], dark: ['#1f1202', '#b07612', '#f0b030', '#ffd770', '#fff6d6'] };
const icon = (C) => (m) => ({ palette: C[m], neutral: NEUTRAL[m] });
export const ICONS = {
  done: icon(GREEN),
  error: icon(RED),
  offline: icon(RED),
  locked: icon(ORANGE),
  question: icon(ORANGE),
  exit: icon(ORANGE),
  retry: icon(RED),
  star: icon(GOLD),
  course: icon(GOLD),
  fetch: icon(ORANGE),
  lesson: icon(ORANGE),
  test: icon(ORANGE),
  saved: icon(ORANGE),
  search: icon(ORANGE),
  rank: icon(GOLD),
};
