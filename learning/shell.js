/*
 * Gramma — the phone shell shared by the test page and the results page:
 * text helpers, the state icons, the toast, the bottom sheet, the theme and the framed phone's scale.
 * The learning page uses only the state icons and keeps its own copy of the rest in app.js.
 */
window.GrammaShell = (function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const EMBED = params.get('embed') === '1';
  if (EMBED) root.setAttribute('data-embed', '');

  const fa = (n) => Number(n).toLocaleString('fa-IR', { useGrouping: false });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // English inside Persian keeps its own direction and font.
  const LATIN = /([A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*)/;
  const faText = (s) => String(s).split(LATIN)
    .map((part, i) => (i % 2 ? `<bdi lang="en">${esc(part)}</bdi>` : esc(part))).join('');
  const ORDINAL = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم'];
  const ordinal = (n) => ORDINAL[n - 1] || `${fa(n)}م`;
  function duration(ms) {
    const s = Math.max(1, Math.round(ms / 1000));
    const m = Math.floor(s / 60), r = s % 60;
    if (!m) return `${fa(s)} ثانیه`;
    return r ? `${fa(m)} دقیقه و ${fa(r)} ثانیه` : `${fa(m)} دقیقه`;
  }

  // The same icons as the learning page: a margin cross or tick.
  const TICK = {
    right: '<svg class="tick" width="21" height="21" aria-hidden="true"><use href="#i-right"/></svg>',
    wrong: '<svg class="tick" width="21" height="21" aria-hidden="true"><use href="#i-wrong"/></svg>'
  };
  // A pen circle, drawn by hand in one go: anticlockwise from the top right, once round and nearly half again, the
  // second pass drifting off the first, with a lighter line beside it and a flick at the end. The same circle three
  // times over, each a little different: styles.css draws it in, then flips through them so the line stays alive.
  const RING = '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><g><path pathLength="1" d="M75 24C71 23 61 19 55 18 48 17 42 15 35 17 28 18 20 22 15 26 11 31 10 37 9 43 9 49 10 56 13 61 16 67 21 72 26 76 32 80 38 84 46 86 53 87 62 85 69 83 76 81 84 78 89 74 94 69 100 63 101 56 101 50 97 41 94 35 90 29 85 25 79 21 73 17 65 13 58 12 50 10 42 9 34 11 26 12 16 15 11 20 5 25 4 33 2 41 0 48 0 61-1 65"/><path pathLength="1" d="M67 15C63 15 53 14 46 14 38 15 29 16 23 20 16 23 9 27 7 33 5 39 7 47 9 53 10 59 13 65 18 69 22 74 30 78 37 81 43 83 50 85 57 85 65 85 73 84 80 80 86 77 92 70 95 63 98 57 99 50 97 44 95 38 90 32 85 27 79 23 73 20 66 17 59 14 52 11 45 11 38 11 30 13 24 16 18 20 13 27 10 33 8 39 7 46 8 53 8 60 12 71 13 75"/></g><g><path pathLength="1" d="M77 23C73 22 63 19 56 18 49 17 41 15 35 16 28 17 19 21 15 25 11 30 10 38 9 44 9 50 9 57 12 62 14 67 19 73 24 76 30 80 37 83 45 84 53 85 63 85 70 83 77 81 84 77 89 73 94 68 98 62 99 56 100 50 97 42 94 36 91 30 85 25 79 21 73 17 66 14 58 12 51 10 41 8 33 9 25 10 15 15 10 20 4 25 1 33 0 40-2 47 0 61 0 65"/><path pathLength="1" d="M68 16C64 15 52 13 45 13 37 14 29 14 23 17 17 21 11 29 8 35 5 41 6 47 7 53 8 59 11 66 16 72 21 77 29 81 36 84 43 86 49 87 56 87 63 86 72 84 78 81 84 77 92 71 95 65 98 59 98 50 96 44 95 37 89 32 84 28 79 23 71 20 65 18 59 15 53 13 46 12 39 12 29 11 22 15 16 19 10 28 8 34 5 41 5 47 6 53 7 60 13 70 14 73"/></g><g><path pathLength="1" d="M77 24C73 23 64 21 57 20 50 18 42 15 35 16 28 17 19 22 15 26 11 31 10 37 10 43 9 49 9 55 12 61 15 67 21 73 26 77 32 81 38 84 45 85 53 86 62 85 69 83 76 81 84 78 89 73 94 69 97 61 99 55 100 49 99 42 96 36 93 31 85 25 79 21 72 17 66 13 58 11 51 8 41 7 33 9 25 10 16 15 11 21 6 27 4 35 2 42 0 50 0 61 0 65"/><path pathLength="1" d="M67 14C63 14 52 14 45 14 37 15 28 15 22 18 16 21 11 28 9 33 7 39 8 45 9 51 11 58 13 65 17 70 21 76 28 81 34 83 41 85 50 85 57 84 65 84 74 82 80 79 86 76 90 71 93 65 96 60 99 52 98 46 97 40 91 33 86 28 81 23 75 18 68 15 61 13 53 12 46 12 38 12 29 15 23 18 17 21 10 26 7 32 5 37 5 45 6 52 7 58 11 69 12 73"/></g></svg>';

  /* ---------- State icons ----------
   * Pixel dither objects made with pixelfx (assets/states/source): each is a one-row strip of 128px frames at 30 fps,
   * in a light and a dark ink (assets/states/<name>-<theme>.png): the intro, then one seamless loop.
   * styles.css plays the intro once and then repeats the loop (.px-icon). */
  function stateIcon(name) {
    return `<span class="px-icon px-${name}" aria-hidden="true"></span>`;
  }

  // Loading a lesson, a test or a result: laid out like the other state screens, with its own animated icon.
  const waiting = (icon, title) => `<div class="notice is-wait" role="status">
      <div class="notice-mark">${stateIcon(icon)}</div>
      <h2 class="notice-title">${title}</h2>
      <p class="notice-text">چند لحظه صبر کن.</p>
    </div>`;

  /* ---------- Toast and live region ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2600);
  }
  function announce(msg) { const a = $('announce'); a.textContent = ''; requestAnimationFrame(() => { a.textContent = msg; }); }

  /* ---------- Bottom sheet (exit confirm, score details) ----------
   * Inside the phone, above a scrim. It rises from the bottom edge and slides back down when it closes;
   * it can be dragged down to close. The screen behind is inert while it is open; Escape, the scrim and
   * the drag close it with the first action (always the safe one), and focus returns where it was. */
  let sheetDone = null, sheetReturn = null, sheetFinish = null;
  function sheet({ title, body, actions }) {
    const layer = $('sheet');
    closeSheet(null, true);
    sheetReturn = document.activeElement;
    layer.querySelector('.sheet-title').innerHTML = title;
    layer.querySelector('.sheet-body').innerHTML = body;
    layer.querySelector('.sheet-actions').innerHTML = actions.map((a, i) =>
      `<button class="btn ${a.kind || (i ? 'btn-quiet' : 'btn-primary')}" type="button" data-sheet="${esc(a.id)}">${esc(a.label)}</button>`).join('');
    layer.hidden = false;
    $('screen').inert = true;
    layer.querySelector('[data-sheet]').focus({ preventScroll: true });
    return new Promise((resolve) => { sheetDone = resolve; });
  }
  function closeSheet(id, silent) {
    const layer = $('sheet'), panel = layer.querySelector('.sheet');
    if (sheetFinish) { if (silent) sheetFinish(); return; }       // already sliding out
    if (layer.hidden) return;
    $('screen').inert = false;
    const done = sheetDone; sheetDone = null;
    let ended = false;
    sheetFinish = () => {
      if (ended) return;
      ended = true; sheetFinish = null;
      layer.hidden = true;
      layer.classList.remove('is-closing');
      panel.classList.remove('is-snapping');
      panel.style.transform = ''; layer.querySelector('.sheet-scrim').style.opacity = '';
      if (!silent && sheetReturn && document.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
      if (done) done(id);
    };
    if (silent) return sheetFinish();
    layer.classList.add('is-closing');                           // slides down from wherever it is, then hides
    panel.addEventListener('animationend', function end(e) { if (e.target === panel) { panel.removeEventListener('animationend', end); sheetFinish?.(); } });
    setTimeout(() => sheetFinish?.(), 400);
  }
  const sheetOpen = () => !$('sheet').hidden && !$('sheet').classList.contains('is-closing');
  // Drag the sheet down to close it: it follows the finger (a little resistance upward), the scrim fades
  // with it, and letting go past a third of its height, or with a flick, closes it; otherwise it springs back.
  function dragSheet(layer) {
    const panel = layer.querySelector('.sheet'), scrim = layer.querySelector('.sheet-scrim');
    let y0 = null, dy = 0, last = [];
    panel.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button, a') || sheetFinish) return;
      y0 = e.clientY; dy = 0; last = [[e.timeStamp, 0]];
      try { panel.setPointerCapture(e.pointerId); } catch {}
      panel.classList.remove('is-snapping');
    });
    panel.addEventListener('pointermove', (e) => {
      if (y0 === null) return;
      const raw = (e.clientY - y0) / (parseFloat(getComputedStyle($('device')).getPropertyValue('--fit')) || 1);
      dy = raw > 0 ? raw : -Math.min(12, -raw * 0.2);
      last = [...last.slice(-3), [e.timeStamp, dy]];
      panel.style.transform = `translateY(${dy}px)`;
      scrim.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / panel.offsetHeight));
    });
    const release = () => {
      if (y0 === null) return;
      y0 = null;
      const [ta, ya] = last[0], [tb, yb] = last[last.length - 1], v = (yb - ya) / Math.max(1, tb - ta);
      if (dy > panel.offsetHeight / 3 || (v > 0.5 && dy > 16)) { closeSheet(layer.querySelector('[data-sheet]')?.dataset.sheet ?? null); return; }
      panel.classList.add('is-snapping');
      panel.style.transform = ''; scrim.style.opacity = '';
    };
    panel.addEventListener('pointerup', release);
    panel.addEventListener('pointercancel', release);
  }
  function wireSheet() {
    const layer = $('sheet');
    dragSheet(layer);
    layer.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sheet]');
      if (b) closeSheet(b.dataset.sheet);
      else if (e.target.classList.contains('sheet-scrim')) closeSheet(layer.querySelector('[data-sheet]')?.dataset.sheet ?? null);
    });
    layer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeSheet(layer.querySelector('[data-sheet]')?.dataset.sheet ?? null); }
      if (e.key !== 'Tab') return;
      const f = [...layer.querySelectorAll('button')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* ---------- Theme and the framed phone ---------- */
  const theme = () => root.getAttribute('data-theme');
  function setTheme(t) { root.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light'); }
  function fitDevice() {
    const device = $('device');
    const room = window.innerHeight - 48;
    const need = 844 + 2 * 11;
    device.style.setProperty('--fit', String(Math.min(1, room / need).toFixed(3)));
  }
  // A link to another screen of the prototype, keeping the theme.
  const href = (page, query) => `${page}?${new URLSearchParams({ ...query, theme: theme() })}`;

  function boot() {
    const t = params.get('theme');
    setTheme(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    wireSheet();
    if (!EMBED) { fitDevice(); window.addEventListener('resize', fitDevice); }
  }

  return { $, params, EMBED, fa, esc, faText, ordinal, duration, TICK, RING, stateIcon, waiting, toast, announce,
    sheet, closeSheet, sheetOpen, theme, setTheme, href, boot };
})();
