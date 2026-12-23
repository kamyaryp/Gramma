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
  // A pen circle, drawn by hand: one line, anticlockwise from the top right, once round and a little more. It starts
  // inside the circle and leaves outside it, so the line never touches itself. The same circle three times, each a
  // hair different: styles.css draws it in, then flips through them so the line stays alive.
  const RING = '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M70.3 30.7C68 29.2 61.6 24 56.4 21.9 51.2 19.9 45.4 18.2 39.2 18.5 33 18.8 24.4 20.3 19.2 23.6 14 26.9 9.9 32.8 8.1 38.4 6.2 44 6.7 51.5 8.2 57.2 9.8 62.9 13.1 68.1 17.6 72.6 22 77.1 28.8 82.1 35 84.3 41.3 86.5 48.7 86.2 55.2 85.6 61.7 85.1 68.4 83.9 74.1 80.9 79.7 77.9 85.6 72.9 88.9 67.6 92.2 62.2 94.3 54.9 93.9 48.8 93.4 42.7 90.4 36.6 86.3 31.1 82.1 25.7 75.3 19.7 68.8 16.2 62.4 12.7 51 11.1 47.5 10.1"/><path pathLength="1" d="M70.3 30.6C68.2 29.3 62.9 24.8 57.5 22.8 52 20.9 44.1 18.8 37.8 18.9 31.6 19 24.8 20.2 20 23.3 15.1 26.5 10.6 32.2 8.8 37.9 7 43.6 7.4 51.6 9.1 57.4 10.8 63.1 14.8 67.9 19 72.4 23.2 76.9 28.1 81.9 34.3 84.2 40.5 86.6 49.3 87.3 56.2 86.8 63 86.2 70.1 84.3 75.5 81 80.9 77.8 85.5 72.5 88.6 67.1 91.7 61.6 94.3 54.4 94.1 48.4 93.9 42.4 91.5 36.3 87.4 31.2 83.3 26 76.3 20.9 69.5 17.4 62.6 13.9 50.3 11.2 46.4 10"/><path pathLength="1" d="M72 30.8C69.5 29.5 62.6 24.8 57.1 22.8 51.6 20.7 45.4 18.3 39.2 18.6 33 18.9 25.1 21.1 19.9 24.6 14.7 28 9.8 34.1 8 39.3 6.1 44.6 7.2 50.9 8.8 56.3 10.3 61.7 12.9 67.5 17.4 72 21.8 76.4 29.2 80.6 35.5 83 41.8 85.4 48.6 86.9 55.1 86.5 61.6 86 68.9 83.7 74.3 80.5 79.8 77.3 84.8 72.5 88 67.3 91.2 62.1 93.5 55.4 93.3 49.4 93.1 43.4 90.7 36.7 86.7 31.3 82.6 26 75.4 21.1 69 17.6 62.6 14.1 51.7 11.4 48.2 10.2"/></svg>';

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
