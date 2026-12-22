// Builds the state icons: one-row strips of 128px frames, light and dark, into learning/assets/states.
// Each strip is the intro (the icon dissolving in) followed by one seamless loop.
//
//   git clone https://github.com/patch-gg/pixelfx
//   cp learning/assets/states/source/*.js pixelfx/src/fx/ui/      (the effects and their shared _dither.js)
//   node learning/assets/states/source/build.mjs pixelfx [names...]   (all icons, or just the ones named)
//
// The palettes are in palettes.mjs. If a frame count changes, update .px-icon in styles.css.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ICONS } from './palettes.mjs';
const PX = resolve(process.argv[2] || 'pixelfx');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { loadEffect, canvas, save } = await import(pathToFileURL(join(PX, 'tools/lib/fxlib.mjs')).href);
const { createFrame, clearFrame, createFx, composite } = await import(pathToFileURL(join(PX, 'src/core/index.js')).href);
const { INTRO, SIZE } = await import(pathToFileURL(join(PX, 'src/fx/ui/_dither.js')).href);

// every frame of an effect on transparency, each drawn once
function frames(mod, duration, options) {
  const { fps, origin: [x, y] } = mod.meta, n = Math.round(duration * fps), frame = createFrame(SIZE, SIZE);
  const fx = createFx({ ...mod, meta: { ...mod.meta, duration } }, { x, y, ...options });
  return Array.from({ length: n }, (_, i) => {
    if (i) fx.update(1 / fps);
    clearFrame(frame);
    fx.draw(frame);
    return composite(frame, new Uint8ClampedArray(SIZE * SIZE * 4), null);
  });
}

let counts;
const only = process.argv.slice(3);
for (const [name, opts] of Object.entries(ICONS)) {
  if (only.length && !only.includes(name)) continue;
  const fx = await loadEffect(`ui/state-${name}`);
  for (const mode of ['light', 'dark']) {
    const options = { ...opts(mode), mode, light: 0 };
    const a = frames(fx.mod, INTRO, { ...options, intro: 1 }), b = frames(fx.mod, fx.meta.duration, options);
    const all = [...a, ...b], img = canvas(SIZE * all.length, SIZE, [0, 0, 0, 0]);
    all.forEach((f, i) => img.paste(f, SIZE, SIZE, i * SIZE, 0));
    save(`${OUT}/${name}-${mode}.png`, img.png());
    counts = { intro: a.length, loop: b.length };
  }
}
console.log(JSON.stringify(counts));
