// Builds the state icons: one-row strips of 64px frames, light and dark, into learning/assets/states.
//
//   git clone https://github.com/patch-gg/pixelfx
//   cp learning/assets/states/source/*.js pixelfx/src/fx/ui/      (the effects and their shared _state.js and _page.js)
//   node learning/assets/states/source/build.mjs pixelfx
//
// The palettes are the app's colours (styles.css): ink, --right, --wrong, --flare, and gold for the star.
// If a frame count changes, update STATE_FRAMES in shell.js.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const PX = resolve(process.argv[2] || 'pixelfx');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { loadEffect, renderFrames, canvas, save } = await import(pathToFileURL(join(PX, 'tools/lib/fxlib.mjs')).href);
const INK = { light: ['#141311', '#4a4740', '#625d55', '#8f8a81', '#c9c4bb'], dark: ['#050505', '#6b665e', '#b9b4a9', '#ece8e1', '#ffffff'] };
const GREEN = { light: ['#0b3a20', '#16613a', '#1e7a46', '#3fa86b', '#bfe9cf'], dark: ['#062012', '#2f8f58', '#6fd39a', '#a8ecc4', '#eafff2'] };
const RED = { light: ['#4d0f08', '#962618', '#c03221', '#e0604c', '#ffd2c9'], dark: ['#2a0703', '#c94a37', '#ff8a78', '#ffb8ab', '#fff0ec'] };
const ORANGE = { light: ['#4d1a04', '#b8410f', '#ff5b1f', '#ff8f5e', '#ffe0d0'], dark: ['#2a0e02', '#d9480f', '#ff5b1f', '#ff9a6a', '#fff0e8'] };
const GOLD = { light: ['#3d2404', '#8a5a0a', '#d9951a', '#ffc94a', '#fff3c4'], dark: ['#1f1202', '#b07612', '#f0b030', '#ffd770', '#fff6d6'] };
// The notebook page: paper, its rules, the pink margin line and written ink.
const PAGE = {
  light: { paper: ['#3a352d', '#cfc8b9', '#f6f2e8', '#fffdf8', '#ffffff'], rule: '#d9d2c5', margin: '#eea79b', ink: '#55514a' },
  dark: { paper: ['#050505', '#8d877c', '#d6d0c4', '#ece8e1', '#ffffff'], rule: '#b5afa4', margin: '#d9877a', ink: '#3b3833' },
};
const CAP = { light: ['#141311', '#3a3833', '#4a4740', '#6b665e', '#9a958b'], dark: ['#050505', '#45423c', '#625d55', '#857f75', '#b0aa9f'] };
const ICONS = {
  done: (m) => ({ palette: GREEN[m], ...PAGE[m] }),
  error: (m) => ({ palette: RED[m], ...PAGE[m] }),
  offline: (m) => ({ palette: RED[m], trail: INK[m], ...PAGE[m] }),
  locked: (m) => ({ palette: INK[m], strap: ORANGE[m], lock: GOLD[m], ...PAGE[m] }),
  question: (m) => ({ palette: ORANGE[m], ...PAGE[m] }),
  exit: (m) => ({ palette: ORANGE[m], ...PAGE[m] }),
  retry: (m) => ({ palette: RED[m], ...PAGE[m] }),
  star: (m) => ({ palette: GOLD[m], ...PAGE[m] }),
  course: (m) => ({ palette: CAP[m], tassel: ORANGE[m], glint: GOLD[m] }),
};
const frames = {};
for (const [name, opts] of Object.entries(ICONS)) {
  const fx = await loadEffect(`ui/state-${name}`);
  for (const mode of ['light', 'dark']) {
    const r = renderFrames(fx, { options: { ...opts(mode), light: mode === 'dark' ? 0.35 : 0 } });
    const img = canvas(r.w * r.n, r.h, [0, 0, 0, 0]);
    r.frames.forEach((f, i) => img.paste(f.clear, r.w, r.h, i * r.w, 0));
    save(`${OUT}/${name}-${mode}.png`, img.png());
    frames[name] = r.n;
  }
}
console.log(JSON.stringify(frames));
