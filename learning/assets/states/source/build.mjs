// Builds the state icons: one-row strips of 64px frames, light and dark, into learning/assets/states.
// Each strip is the intro (the icon dissolving in) followed by one seamless loop.
//
//   git clone https://github.com/patch-gg/pixelfx
//   cp learning/assets/states/source/*.js pixelfx/src/fx/ui/      (the effects and their shared _dither.js)
//   node learning/assets/states/source/build.mjs pixelfx [names...]   (all icons, or just the ones named)
//
// It also builds the glow behind the results badge (glow-<name>-<theme>.png), see below.
// The palettes are in palettes.mjs. If a frame count changes, update .px-icon or .badge::before in styles.css.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ICONS } from './palettes.mjs';
const PX = resolve(process.argv[2] || 'pixelfx');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { loadEffect, renderFrames, canvas, save } = await import(pathToFileURL(join(PX, 'tools/lib/fxlib.mjs')).href);
const { INTRO, b8 } = await import(pathToFileURL(join(PX, 'src/fx/ui/_dither.js')).href);

// The glow behind the results badge: the icon's own halo carried further out. 120 x 80 cells shown at 2x, so its
// dots are the icon's dots on the icon's grid: ordered dither in one tone of the icon's colour, thinning with the
// distance from the icon's silhouette, heavier on the shadow side, and empty behind the icon itself.
// GLOW.intro frames spread it out from the icon (the first few empty, so the icon comes first), then GLOW.loop frames send a slow swell through it.
const GLOW = { w: 120, h: 80, intro: 12, loop: 24, icons: ['done', 'retry', 'star', 'course', 'locked'] };
const rgbOf = (h, k = 1) => [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k));
function glow(name, mode, frames, palette) {
  const { w, h } = GLOW, ox = (w - 64) / 2, oy = (h - 64) / 2, S = 64;
  // the silhouette: cells the icon covers in every loop frame, without its loose halo dots, its dither holes closed
  const solid = new Uint8Array(S * S).fill(1);
  for (const f of frames) {
    const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && f.clear[(y * S + x) * 4 + 3] > 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += on(x + dx, y + dy) ? 1 : 0;
      if (n < 4) solid[y * S + x] = 0;
    }
  }
  const cells = [];
  for (let i = 0; i < S * S; i++) if (solid[i]) cells.push([ox + (i % S), oy + ((i / S) | 0)]);
  const near = Array.from({ length: w * h }, (_, i) => {
    const x = i % w, y = (i / w) | 0;
    let d = 1e9, vx = 0, vy = 0;
    for (const [cx, cy] of cells) { const q = (x - cx) ** 2 + (y - cy) ** 2; if (q < d) { d = q; vx = x - cx; vy = y - cy; } }
    d = Math.sqrt(d);
    return { d, side: d ? 0.5 + (0.355 * (vx + vy)) / d : 0 };
  });
  // dark: the halo's deep tone. light: between the lit and the pale tone, and thinner, so the pale page keeps its edge
  const dark = mode === 'dark', lit = rgbOf(palette[3]), pale = rgbOf(palette[4]);
  const c = dark ? rgbOf(palette[1], 0.5) : lit.map((v, i) => Math.round(v * 0.6 + pale[i] * 0.4));
  const n = GLOW.intro + GLOW.loop, img = canvas(w * n, h, [0, 0, 0, 0]);
  for (let f = 0; f < n; f++) {
    const u = Math.min(1, Math.max(0, f - 2) / (GLOW.intro - 3)), reach = 1 - (1 - u) ** 3, ph = f < GLOW.intro ? 0 : (f - GLOW.intro) / GLOW.loop;
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = (i / w) | 0, { d, side } = near[i];
      if (!d) continue;
      const edge = Math.min(1, Math.min(x + 1, w - x, y + 1, h - y) / 10);      // never cut off by the frame
      const swell = 1 + 0.22 * Math.sin(2 * Math.PI * ph - d * 0.28);
      const k = Math.max(0, 1 - d / (27 * reach + 0.01)) ** 1.7 * (dark ? 0.3 + 0.28 * side : 0.13 + 0.3 * side) * swell * edge * Math.min(1, u * 1.5);
      if (b8(x, y) < k) img.data.set([...c, 255], (y * img.w + f * w + x) * 4);
    }
  }
  save(`${OUT}/glow-${name}-${mode}.png`, img.png());
}

let counts;
const only = process.argv.slice(3);
for (const [name, opts] of Object.entries(ICONS)) {
  if (only.length && !only.includes(name)) continue;
  const fx = await loadEffect(`ui/state-${name}`);
  const introFx = { ...fx, meta: { ...fx.meta, duration: INTRO }, mod: { ...fx.mod, meta: { ...fx.meta, duration: INTRO } } };
  for (const mode of ['light', 'dark']) {
    const options = { ...opts(mode), mode, light: 0 };
    const a = renderFrames(introFx, { options: { ...options, intro: 1 } }), b = renderFrames(fx, { options });
    const all = [...a.frames, ...b.frames], img = canvas(64 * all.length, 64, [0, 0, 0, 0]);
    all.forEach((f, i) => img.paste(f.clear, 64, 64, i * 64, 0));
    save(`${OUT}/${name}-${mode}.png`, img.png());
    if (GLOW.icons.includes(name)) glow(name, mode, b.frames, options.palette);
    counts = { intro: a.n, loop: b.n };
  }
}
console.log(JSON.stringify(counts));
