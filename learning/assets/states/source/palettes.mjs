// The state icons' palettes, light and dark: the app's colours (styles.css), ink, --right, --wrong, --flare,
// and gold. Each ramp runs outline, shadow, body, lit, highlight; an icon prints in four tones of one ramp
// (the last four), as dither prints do.
const INK = { light: ['#141311', '#3a3833', '#625d55', '#8f8a81', '#d6d1c7'], dark: ['#050505', '#6b665e', '#b9b4a9', '#ece8e1', '#ffffff'] };
const GREEN = { light: ['#0b3a20', '#16613a', '#1e7a46', '#3fa86b', '#bfe9cf'], dark: ['#062012', '#2f8f58', '#6fd39a', '#a8ecc4', '#eafff2'] };
const RED = { light: ['#4d0f08', '#962618', '#c03221', '#e0604c', '#ffd2c9'], dark: ['#2a0703', '#c94a37', '#ff8a78', '#ffb8ab', '#fff0ec'] };
const ORANGE = { light: ['#4d1a04', '#b8410f', '#ff5b1f', '#ff8f5e', '#ffe0d0'], dark: ['#2a0e02', '#d9480f', '#ff7a45', '#ffa477', '#fff0e8'] };
const GOLD = { light: ['#3d2404', '#8a5a0a', '#d9951a', '#ffc94a', '#fff3c4'], dark: ['#1f1202', '#b07612', '#f0b030', '#ffd770', '#fff6d6'] };
export const ICONS = {
  done: (m) => ({ palette: GREEN[m] }),
  error: (m) => ({ palette: RED[m] }),
  offline: (m) => ({ palette: RED[m] }),
  locked: (m) => ({ palette: INK[m] }),
  question: (m) => ({ palette: ORANGE[m] }),
  exit: (m) => ({ palette: ORANGE[m] }),
  retry: (m) => ({ palette: RED[m] }),
  star: (m) => ({ palette: GOLD[m] }),
  course: (m) => ({ palette: GOLD[m] }),
};
