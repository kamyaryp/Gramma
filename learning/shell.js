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
  // A pen circle, drawn by hand: a loop that overshoots where it started.
  const RING = '<svg class="ring" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M66 9C46 3 15 9 7 30s9 43 44 44 46-14 44-34S78 6 46 8"/></svg>';

  /* ---------- State icons ----------
   * Pixel marks made with pixelfx (assets/states/source): each is a one-row strip of 64px frames at 30 fps,
   * in a light and a dark ink (assets/states/<name>-<theme>.png). It plays once and holds its last frame.
   * The number is each strip's frame count. */
  const STATE_FRAMES = { done: 36, error: 34, offline: 37, locked: 36, question: 39, exit: 33, retry: 40, star: 42, course: 43 };
  function stateIcon(name) {
    const n = STATE_FRAMES[name];
    return `<span class="px-icon px-${name}" style="--n:${n};animation-duration:${Math.round((n * 1000) / 30)}ms;animation-timing-function:steps(${n - 1},end)" aria-hidden="true"></span>`;
  }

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
   * Inside the phone, above a scrim. The screen behind is inert while it is open; Escape and the
   * scrim close it (the first action is always the safe one), and focus returns where it was. */
  let sheetDone = null, sheetReturn = null;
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
    const layer = $('sheet');
    if (layer.hidden) return;
    layer.hidden = true;
    $('screen').inert = false;
    const done = sheetDone; sheetDone = null;
    if (!silent && sheetReturn && document.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
    if (done) done(id);
  }
  const sheetOpen = () => !$('sheet').hidden;
  function wireSheet() {
    const layer = $('sheet');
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

  return { $, params, EMBED, fa, esc, faText, ordinal, duration, TICK, RING, stateIcon, toast, announce,
    sheet, closeSheet, sheetOpen, theme, setTheme, href, boot };
})();
