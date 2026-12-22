// Builds the state icons: one-row strips of 64px frames, light and dark, into learning/assets/states.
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
const { loadEffect, renderFrames, canvas, save } = await import(pathToFileURL(join(PX, 'tools/lib/fxlib.mjs')).href);
const { INTRO } = await import(pathToFileURL(join(PX, 'src/fx/ui/_dither.js')).href);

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
    counts = { intro: a.n, loop: b.n };
  }
}
console.log(JSON.stringify(counts));
