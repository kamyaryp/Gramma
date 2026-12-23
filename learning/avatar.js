/*
 * Gramma — the pixel characters, their ranks' effects, the medals and the winners' stand (spec 07 / Avatar).
 *
 * Drawn by code on a grid of 28 x 32 cells, no image files. One suit of armour, five characters (the first is the
 * companion of the Figma design), thirty tiers. What a tier changes: every five tiers the trim changes metal, and
 * inside those five the armour gains a part each time. A tier never changes the character's own colour.
 * The effect belongs to the global rank, not to the tier or to today's rank: 1, 2, 3, 4-10, 11-100, 101-1000, none.
 *
 *   GrammaAvatar.CHARACTERS                    → [{ id, name }]
 *   GrammaAvatar.band(rank)                    → 0..6, the effect a global rank wears (6: none)
 *   GrammaAvatar.portrait({char, tier, rank})  → html: head and shoulders for a row
 *   GrammaAvatar.figure({char, tier, rank})    → html: the whole figure, its effect alive
 *   GrammaAvatar.medal(kind)  .stand(place)    → html: 'gold' | 'silver' | 'bronze'; 1 | 2 | 3
 *   GrammaAvatar.paint(root)                   → draws every one of these inside root
 *
 * The art is this prototype's proposal; the spec leaves the 150 drawings open.
 */
window.GrammaAvatar = (function () {
  'use strict';

  const W = 28, H = 32, K = '#1c1a18', EYE = '#fffdf8';
  // main colour: light, base, dark
  const CHARACTERS = [
    { id: 1, name: 'گربه', main: ['#ff9a63', '#ff5b1f', '#b5380b'] },
    { id: 2, name: 'سیمرغ', main: ['#f2789f', '#d43d6c', '#8c1f45'] },
    { id: 3, name: 'اژدها', main: ['#7fd08a', '#2f9e58', '#17633a'] },
    { id: 4, name: 'شیر', main: ['#ffd873', '#eba21c', '#a3660a'] },
    { id: 5, name: 'جغد', main: ['#9aa8f2', '#5a6bd8', '#34408f'] }
  ];
  // the trim: light, base, dark. One metal for every five tiers.
  const TRIM = [
    ['#d9d3c8', '#a8a196', '#6b665e'], ['#e9a679', '#c0693a', '#7d3d1c'], ['#8fe0d3', '#33a899', '#1b665d'],
    ['#a9cbff', '#4f86e0', '#2b4f91'], ['#cdb2ff', '#8d62dd', '#553691'], ['#ffe9a6', '#f0b429', '#a26e0c']
  ];
  const EFFECT = [
    ['#fff1b8', '#ffc53d', '#d08c10'], ['#ffffff', '#cfd6dd', '#8d99a5'], ['#ffd2b0', '#d9854c', '#93502a'],
    ['#ffd9a0', '#ff8a3c', '#d9430f'], ['#ffc9ad', '#ff7a45', '#ff5b1f'], ['#cfe0f5', '#8fb0d8', '#6f8fb8']
  ];
  const METAL = { gold: ['#fff1b8', '#f2b72e', '#a8700c'], silver: ['#ffffff', '#c3c9cf', '#7f8790'], bronze: ['#f6c49c', '#c9794a', '#7e4423'] };

  const band = (rank) => (!rank || rank > 1000 ? 6 : rank <= 3 ? rank - 1 : rank <= 10 ? 3 : rank <= 100 ? 4 : 5);
  const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- One figure ---------- */
  function figure(ctx, { char, tier }, step = 0) {
    const c = CHARACTERS[(char || 1) - 1] || CHARACTERS[0], [ML, M, MD] = c.main;
    const g = Math.min(5, Math.floor((tier - 1) / 5)), s = (tier - 1) % 5, [TL, T, TD] = TRIM[g];
    const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
    const two = (x, y, w, h, col) => { px(x, y, w, h, col); px(W - x - w, y, w, h, col); };   // and its mirror image
    // a plate: outline, face, lit from the top left
    const plate = (x, y, w, h, [l, m, d]) => { px(x, y, w, h, K); px(x + 1, y + 1, w - 2, h - 2, m); px(x + 1, y + 1, w - 2, 1, l); px(x + 1, y + 1, 1, h - 2, l); px(x + w - 2, y + 2, 1, h - 3, d); px(x + 2, y + h - 2, w - 3, 1, d); };
    const pair = (x, y, w, h, ramp) => { plate(x, y, w, h, ramp); plate(W - x - w, y, w, h, ramp); };

    // Behind the body: a cape in the last of every five tiers, wings or a tail
    if (s === 4) { px(7, 17, 14, 12, K); px(8, 17, 12, 11, TD); two(8, 17, 2, 11, T); two(11, 20, 1, 8, K); }
    if (c.id === 2 || c.id === 5) {                                      // folded wings
      two(3, 17, 4, 8, K); two(2, 18, 2, 5, K); two(4, 18, 3, 6, MD); two(3, 19, 1, 3, M); two(4, 18, 1, 4, M); two(5, 25, 2, 1, K);
    } else if (c.id === 3) {                                             // a tail with a spade on its end
      px(20, 25, 5, 2, K); px(24, 21, 2, 5, K); px(23, 19, 4, 3, K); px(24, 20, 2, 1, TL); px(20, 25, 4, 1, M); px(24, 22, 1, 3, M);
    } else {                                                             // a raised tail
      px(20, 24, 5, 3, K); px(23, 17, 4, 8, K); px(21, 25, 3, 1, MD); px(24, 18, 2, 7, M); px(24, 18, 1, 6, ML);
      if (c.id === 4) { px(22, 14, 6, 5, K); px(23, 15, 4, 3, T); px(23, 15, 3, 1, TL); } else px(24, 18, 2, 2, TL);
    }

    // Legs and boots
    pair(8, 25, 5, 5, c.main);
    if (s >= 2) { pair(7, 27, 6, 5, TRIM[g]); } else { two(7, 29, 6, 3, K); two(8, 30, 4, 1, MD); }

    // Arms and hands, then the trunk with its light
    pair(4, 18, 5, 8, c.main);
    two(4, 23, 5, 3, K); two(5, 24, 3, 1, s >= 3 ? TL : MD);
    plate(8, 17, 12, 10, c.main);
    px(10, 19, 8, 5, K); px(11, 20, 6, 3, TD); px(11, 20, 6, 1, T);
    px(13, 20, 2, 3, step % 8 < 4 ? EYE : TL);
    px(9, 25, 10, 1, TD); px(12, 25, 4, 1, TL);                          // the belt
    if (s >= 3) { px(11, 18, 6, 1, TL); px(12, 23, 4, 1, T); }
    if (s >= 1) { pair(3, 16, 7, 4, TRIM[g]); }                          // shoulder plates

    // The head
    if (c.id === 4) { plate(3, 3, 22, 15, TRIM[g]); two(4, 5, 1, 2, K); two(4, 10, 1, 2, K); two(6, 16, 2, 2, K); two(8, 3, 2, 1, K); }   // the mane
    if (c.id === 1) { two(6, 0, 4, 6, K); two(7, 1, 2, 5, M); two(7, 2, 1, 4, MD); }
    if (c.id === 2) { px(12, 0, 4, 5, K); px(13, 0, 2, 5, TL); px(8, 1, 3, 4, K); px(9, 2, 1, 3, T); px(17, 1, 3, 4, K); px(18, 2, 1, 3, T); }
    if (c.id === 3) { two(4, 0, 3, 5, K); two(6, 3, 4, 3, K); two(5, 1, 1, 4, TL); two(6, 4, 3, 1, T); }
    if (c.id === 5) { two(5, 1, 5, 5, K); two(6, 2, 2, 3, M); two(8, 3, 1, 2, MD); }
    plate(5, 4, 18, 14, c.main);
    if (g >= 2) { px(12, 3, 4, 3, K); px(13, 4, 2, 1, TL); }             // a jewel on the brow
    if (g >= 4) { two(8, 3, 3, 3, K); two(9, 4, 1, 1, TL); }             // and two beside it: a crown
    // the visor: dark glass, eyes, and a mouth or a beak
    const blink = step % 40 === 39;
    if (c.id === 5) {
      two(7, 7, 7, 7, K); two(8, 8, 5, 5, TL); two(9, 9, 3, 3, K); if (!blink) two(9, 9, 1, 1, EYE);
      px(13, 11, 2, 4, K); px(13, 12, 2, 2, T);
    } else {
      px(7, 7, 14, 6, K); two(9, 8, 3, blink ? 1 : 3, blink ? TL : EYE); two(7, 6, 5, 1, ML);
      if (c.id === 2) { px(11, 12, 6, 4, K); px(12, 13, 4, 1, TL); px(12, 14, 4, 1, T); px(13, 15, 2, 1, TD); }
      else if (c.id === 3) { px(9, 13, 10, 3, K); px(10, 13, 8, 2, M); px(10, 13, 8, 1, ML); two(11, 14, 1, 1, K); }
      else if (c.id === 4) { px(11, 13, 6, 3, K); px(12, 13, 4, 2, EYE); px(13, 13, 2, 1, K); }
      else { px(12, 14, 4, 2, K); px(13, 14, 2, 1, TL); two(6, 14, 3, 1, MD); }
    }
  }

  /* ---------- The effect of a global rank: loose light round the figure ---------- */
  function effect(ctx, b, step) {
    if (b > 5) return;
    const [L, M, D] = EFFECT[b], dot = (x, y, r, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), r, r); };
    const cx = W / 2 - 0.5, cy = 16;
    if (b <= 2) {                                                        // the first three: a halo that turns, each with its own count of rays
      const rays = [16, 12, 8][b];
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + step * 0.03, long = i % 2 ? 1 : 3;
        for (let k = 0; k < long; k++) dot(cx + Math.cos(a) * (18.5 + k * 1.6), cy + Math.sin(a) * (17 + k * 1.6), 1, [M, L, D][k]);
      }
      for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2, on = (i + Math.floor(step / 2)) % 11; if (on < 8) dot(cx + Math.cos(a) * 16.6, cy + Math.sin(a) * 15.6, 1, on < 2 ? L : on < 5 ? M : D); }
    }
    const n = [6, 6, 6, 26, 16, 7][b];                                   // sparks that rise
    for (let i = 0; i < n; i++) {
      const life = (hash(i, b) + step * (0.012 + 0.012 * hash(i, 7))) % 1, side = i % 2 ? 1 : -1;
      const x = cx + side * (9 + 8 * hash(i, 3)) + Math.sin(life * 6 + i) * 1.2, y = 33 - life * 34;
      dot(x, y, b === 3 && life < 0.4 ? 2 : 1, life < 0.35 ? L : life < 0.7 ? M : D);
    }
  }

  /* ---------- Medals and the stand ---------- */
  function medal(ctx, kind) {                                            // 14 x 18
    const [L, M, D] = METAL[kind] || METAL.gold, px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    px(2, 0, 4, 6, '#b5380b'); px(3, 0, 2, 6, '#ff5b1f'); px(8, 0, 4, 6, '#b5380b'); px(9, 0, 2, 6, '#ff8f5e'); px(5, 4, 4, 3, '#8a2906');
    const row = [[4, 6], [2, 10], [1, 12], [1, 12], [0, 14], [0, 14], [0, 14], [0, 14], [1, 12], [1, 12], [2, 10], [4, 6]];
    row.forEach(([x, w], i) => px(x, 6 + i, w, 1, D));
    row.slice(1, -1).forEach(([x, w], i) => px(x + 1, 7 + i, w - 2, 1, M));
    px(3, 8, 2, 1, L); px(2, 9, 1, 3, L); px(4, 7, 4, 1, L); px(11, 12, 1, 2, D);
    const digit = { gold: ['.#.', '##.', '.#.', '.#.', '.#.', '###'], silver: ['##.', '..#', '..#', '.#.', '#..', '###'], bronze: ['##.', '..#', '.#.', '..#', '..#', '##.'] }[kind];
    digit.forEach((line, y) => [...line].forEach((ch, x) => { if (ch === '#') px(5 + x, 9 + y, 1, 1, D); }));
    px(8, 9, 1, 6, M); digit.forEach((line, y) => { if (line[2] === '#') px(7, 9 + y, 2, 1, D); });
  }
  // The stand: a pile of notebooks, taller for a better place. 34 cells wide, each notebook 5 high.
  const PILE = { 1: 6, 2: 4, 3: 3 };
  function stand(ctx, place) {
    const n = PILE[place], px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const dark = document.documentElement.dataset.theme === 'dark';
    const tone = dark ? ['#4a4640', '#36332f', '#211f1d', '#5d5850'] : ['#e4dfd6', '#cfc9be', '#a8a196', '#fffdf8'];
    for (let k = 0; k < n; k++) {
      const y = (n - 1 - k) * 5, off = k === n - 1 ? 0 : [1, 0, 2, 1, 0, 1][(k + place) % 6], x = off, w = 34 - off - ([0, 2, 1][(k + place) % 3] && k < n - 1 ? 1 : 0);
      px(x, y, w, 5, tone[2]); px(x + 1, y, w - 2, 1, tone[0]); px(x + 1, y + 1, w - 2, 3, tone[1]);
      if ((k + place) % 2) { px(x + 1, y + 1, w - 2, 3, tone[3]); px(x + 1, y + 2, w - 2, 1, tone[0]); px(x, y, 3, 5, tone[2]); px(x + 1, y + 1, 1, 3, tone[1]); }   // the edges of its pages
      else { px(x + 12, y + 1, 9, 3, tone[3]); px(x + 14, y + 2, 5, 1, tone[2]); }                                                                               // its label
    }
  }

  /* ---------- Elements ---------- */
  const el = (cls, w, h, data) => `<canvas class="${cls}" width="${w}" height="${h}" aria-hidden="true" ${Object.entries(data).map(([k, v]) => `data-${k}="${v}"`).join(' ')}></canvas>`;
  const PORTRAIT = { x: 2, y: 0, w: 24, h: 24 }, PAD = 8;                // the crop for a row; the room round a figure for its effect
  const html = {
    portrait: ({ char, tier, rank }) => `<span class="portrait" data-band="${band(rank)}">${el('px-draw', PORTRAIT.w * 4, PORTRAIT.h * 4, { draw: 'portrait', char, tier })}</span>`,
    figure: ({ char, tier, rank }, still) => el('px-draw figure', (W + 2 * PAD) * 6, (H + PAD) * 6, { draw: 'figure', char, tier, band: band(rank), ...(still ? { still: 1 } : {}) }),
    medal: (kind) => el('px-draw medal', 14 * 4, 18 * 4, { draw: 'medal', kind }),
    stand: (place) => el(`px-draw stand is-${place}`, 34 * 4, PILE[place] * 5 * 4, { draw: 'stand', place })
  };

  function drawOne(cv, step) {
    const ctx = cv.getContext('2d'), d = cv.dataset;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (d.draw === 'portrait') { ctx.setTransform(4, 0, 0, 4, -PORTRAIT.x * 4, -PORTRAIT.y * 4); figure(ctx, { char: +d.char, tier: +d.tier }, 1); }
    else if (d.draw === 'figure') {
      ctx.setTransform(6, 0, 0, 6, PAD * 6, (PAD - 2) * 6); effect(ctx, +d.band, step);
      const bob = step % 16 < 8 ? 0 : 1;                                 // it breathes: the head and trunk settle one cell, the feet stay
      ctx.save(); ctx.beginPath(); ctx.rect(-PAD, 25, W + 2 * PAD, 10); ctx.clip(); figure(ctx, { char: +d.char, tier: +d.tier }, step); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(-PAD, -PAD, W + 2 * PAD, 25 + PAD + bob); ctx.clip(); ctx.translate(0, bob); figure(ctx, { char: +d.char, tier: +d.tier }, step); ctx.restore();
    } else if (d.draw === 'medal') { ctx.setTransform(4, 0, 0, 4, 0, 0); medal(ctx, d.kind); }
    else { ctx.setTransform(4, 0, 0, 4, 0, 0); stand(ctx, +d.place); }
  }

  let timer = 0, step = 1;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function paint(root = document) {
    root.querySelectorAll('canvas[data-draw]').forEach((cv) => drawOne(cv, 1));
    clearInterval(timer);
    timer = setInterval(() => {                                          // ten drawings a second, the live figures only
      const live = document.querySelectorAll('canvas[data-draw="figure"]:not([data-still])');
      if (!live.length) { clearInterval(timer); return; }
      if (document.hidden || still.matches) return;
      step++;
      live.forEach((cv) => drawOne(cv, step));
    }, 100);
  }

  return { CHARACTERS, band, paint, ...html };
})();
