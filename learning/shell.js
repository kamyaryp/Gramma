/*
 * Gramma — the phone shell shared by the app's pages: text helpers, the state icons, the toast, the bottom sheet, the ⋮ menu,
 * the bottom menu of the three tabs, keeping an opening card in view, the theme and the framed phone's scale.
 * The learning page uses the state icons and the links, and keeps its own copy of the rest in app.js.
 */
window.GrammaShell = (function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const EMBED = params.get('embed') === '1';
  if (EMBED) root.setAttribute('data-embed', '');

  /* ---------- Whose app this is ----------
   * ?u= names the account and every link carries it. Without it: the account picked last, or else the sample one, so the
   * app never opens empty. "me" is this browser's own progress and lives in localStorage; what is done in a sample account
   * is kept for this visit only (sessionStorage), so a new tab finds the sample as it was. */
  const DEMO = 'gramma:demo';
  const attempt = (run) => { try { return run(); } catch { return null; } };   // private mode: nothing is kept
  if (!params.get('u')) params.set('u', (!EMBED && attempt(() => localStorage.getItem(DEMO))) || 'raha');
  const user = () => params.get('u');
  const remember = (id) => attempt(() => localStorage.setItem(DEMO, id));
  function own(id = user()) {
    const me = id === 'me', pre = me ? 'gramma:' : `gramma:u:${id}:`, area = () => (me ? localStorage : sessionStorage), on = (run) => (EMBED ? null : attempt(run));
    return {
      get: (k) => on(() => area().getItem(pre + k)), set: (k, v) => on(() => area().setItem(pre + k, String(v))), remove: (k) => on(() => area().removeItem(pre + k)),
      keys: (start = '') => on(() => Object.keys(area()).filter((k) => k.startsWith(pre + start)).map((k) => k.slice(pre.length))) || []
    };
  }

  const fa = (n) => Number(n).toLocaleString('fa-IR', { useGrouping: false });
  const of = (a, b) => `<bdi dir="ltr">${a}/${b}</bdi>`;                     // a count: ۹۶/۱۲۰۰
  const num = (n) => Number(n).toLocaleString('fa-IR');                      // ۱۲۶٬۴۰۰
  const pct = (n) => `٪${Number(n).toLocaleString('fa-IR', { maximumFractionDigits: 1 })}`;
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
  // A pen circle, drawn by hand: one line, anticlockwise from the top right, once round, its two
  // ends meeting and never running over each other. The same circle three times, each a
  // hair different: styles.css draws it in, then flips through them so the line stays alive.
  const RING = '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M74.4 27.3C71.4 25.8 63.1 20 56.8 18.3 50.6 16.6 43.4 15.9 36.9 17.1 30.3 18.3 22.4 21.3 17.7 25.3 12.9 29.4 9.5 35.7 8.3 41.6 7.1 47.4 8.3 54.7 10.6 60.2 12.9 65.8 17.3 70.8 22.3 74.8 27.4 78.7 34.4 82.6 40.9 84.2 47.4 85.7 54.9 85.4 61.4 84.2 67.9 83 75.1 80.9 80.1 77 85.1 73 90 66.6 91.5 60.6 93.1 54.7 92 46.8 89.4 41.1 86.8 35.5 78.2 29 76 26.6"/><path pathLength="1" d="M74.4 27C71.5 25.7 63.6 20.7 57.1 19.1 50.7 17.4 42.4 16 35.9 17.1 29.3 18.1 22.8 21.3 18.1 25.4 13.4 29.6 8.9 36.2 7.8 42 6.7 47.7 8.9 54.4 11.5 59.8 14.1 65.2 18.3 70.3 23.3 74.3 28.2 78.4 34.6 82.5 41.1 84.2 47.5 85.8 55.6 85.6 62.1 84.4 68.6 83.3 75.1 81 80 77 85 73.1 90.3 66.7 92 60.9 93.6 55 92.7 47.6 90 41.8 87.4 36 78.4 28.6 76.1 25.9"/><path pathLength="1" d="M75.1 26.8C72.2 25.5 64.1 20.7 57.6 19.2 51.1 17.7 43 16.6 36.3 17.7 29.5 18.7 21.6 21.6 17 25.6 12.5 29.6 9.8 36.1 8.9 41.9 7.9 47.6 8.8 54.5 11.2 60 13.5 65.5 18.2 70.8 23.2 74.8 28.2 78.9 34.9 82.7 41.3 84.4 47.7 86.1 54.9 86.4 61.4 85.1 68 83.7 75.5 80.5 80.4 76.3 85.3 72.2 89.3 65.9 90.9 60 92.4 54.1 92.3 46.6 89.8 41 87.3 35.4 78.3 28.7 76 26.3"/></svg>';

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
  // With an action ({ label, run }) it stays longer, so there is time to reach the button (undo).
  function toast(msg, action) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.toggle('has-action', !!action);
    if (action) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'toast-action'; b.textContent = action.label;
      b.addEventListener('click', () => { t.classList.remove('is-on'); action.run(); });
      t.append(b);
    }
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), action ? 6000 : 2600);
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

  /* ---------- The ⋮ menu ----------
   * Opens under its button, from that corner. Each row: { id, icon, label, value }. Resolves with the chosen id, or null
   * when it is closed another way (outside, Escape, Tab, back); focus is back on the button by then. */
  function menu(btn, items, label) {
    return new Promise((resolve) => {
      const layer = document.createElement('div'), rows = () => [...layer.querySelectorAll('[role="menuitem"]')];
      layer.className = 'menu-layer';
      layer.innerHTML = `<div class="menu" role="menu" aria-label="${esc(label)}">${items.map((i) => `<button class="menu-row" type="button" role="menuitem" data-id="${i.id}"><svg width="24" height="24" aria-hidden="true"><use href="#${i.icon}"/></svg>${i.label}<span>${i.value}</span></button>`).join('')}</div>`;
      const close = (id = null) => {
        if (layer.classList.contains('is-closing')) return;
        layer.classList.add('is-closing'); removeEventListener('popstate', gone);
        $('screen').inert = false; btn.setAttribute('aria-expanded', 'false');
        if (btn.isConnected) btn.focus({ preventScroll: true });
        setTimeout(() => layer.remove(), 160);
        resolve(id);
      };
      const gone = () => close();
      layer.addEventListener('click', (e) => { const row = e.target.closest('[data-id]'); if (row || e.target === layer) close(row?.dataset.id); });
      layer.addEventListener('keydown', (e) => {
        const all = rows(), i = all.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
        if (to !== undefined) { e.preventDefault(); all.at(to % all.length).focus(); }
        else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); close(); }
      });
      addEventListener('popstate', gone);
      $('sheet').before(layer);
      btn.setAttribute('aria-expanded', 'true'); $('screen').inert = true;
      rows()[0].focus({ preventScroll: true });
    });
  }

  /* ---------- Header of the three tabs and the pages under them ----------
   * The lesson's own header: left the way out (or the first action), right the other action, the name between them. */
  const headBtn = (id, label, attr, off) => `<button class="icon-btn" type="button" ${attr} aria-label="${label}"${off ? ' disabled' : ''}><svg width="24" height="24" aria-hidden="true"><use href="#${id}"/></svg></button>`;
  const tabHead = ({ title, left = '', right = '' }) => `<div class="lesson-head">${left || '<span></span>'}<div class="lesson-name"><h1 class="lesson-title" id="tab-title">${title}</h1></div>${right || '<span></span>'}</div>`;

  /* ---------- Bottom menu: the three tabs (IA) ---------- */
  const TABS = [['learn', 'path.html', 'یادگیری', 'i-book'], ['rank', 'rank.html', 'رتبه‌بندی', 'i-chart'], ['profile', 'profile.html', 'پروفایل', 'i-user']];
  const tabbar = (active) => `<nav class="tabbar" aria-label="بخش‌های اپ">${TABS.map(([id, page, label, icon]) =>
    `<a class="tab" href="${esc(href(page))}"${id === active ? ' aria-current="page"' : ''}><span class="tab-icon"><svg width="24" height="24" aria-hidden="true"><use href="#${icon}${id === active ? '-on' : ''}"/></svg></span>${label}</a>`).join('')}</nav>`;

  /* ---------- The glass bars ----------
   * The scroller fills the screen and the bars lie over it. Their heights go to the CSS (--bar-top, --bar-end), and
   * view() is the part of the scroller between them, on the screen: k is the drawn phone's scale. */
  const inset = { top: 0, end: 0 };
  function bars() {
    const lesson = document.querySelector('.device > .lesson'); if (!lesson) return;
    const [head, foot] = [':scope > :is(.lesson-head, .segments, .tab-head)', ':scope > :is(.lesson-foot, #tabs)'].map((q) => [...lesson.querySelectorAll(q)]);
    const top = Math.max(...head.map((n) => n.offsetTop + n.offsetHeight)), end = Math.max(...foot.map((n) => n.offsetHeight));
    if (top !== inset.top) lesson.style.setProperty('--bar-top', `${inset.top = top}px`);
    if (end !== inset.end) lesson.style.setProperty('--bar-end', `${inset.end = end}px`);
    return [...head, ...foot];
  }
  { const size = new ResizeObserver(bars); (bars() || []).forEach((n) => size.observe(n)); }
  function view(box) {
    bars();
    const r = box.getBoundingClientRect(), k = r.height / box.offsetHeight || 1;
    return { k, top: r.top + inset.top * k, bottom: r.bottom - inset.end * k, height: box.clientHeight - inset.top - inset.end, inset };
  }

  /* ---------- An opening card stays in view ----------
   * It stays where it was tapped, even while the card above it closes, unless its open height would run past the
   * bottom of the scroller: then it glides up just enough, in step with the opening (a grid row growing, styles.css).
   * Its place is set frame by frame, because both cards are still changing height. A finger on the page stops it. */
  let following = 0;
  function follow(box, card, height, foot = 16) {
    const me = ++following, PAD = 8;
    const v = view(box), top = () => (card.getBoundingClientRect().top - v.top) / v.k;
    const from = top(), to = Math.max(PAD, Math.min(from, v.height - height - foot));
    const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380, t0 = performance.now();
    let settled = false;                                    // one more frame once the heights are final
    // A finger put down again takes over. A wheel does not: a mouse or trackpad keeps sending it for a moment after
    // the hand has stopped, so the tail of the last scroll would cut this short and leave the card half hidden.
    box.addEventListener('touchstart', () => { if (following === me) following++; }, { once: true, passive: true });
    const moving = () => box.getAnimations({ subtree: true }).some((a) => a.transitionProperty === 'grid-template-rows');
    // The clock is performance.now() at both ends: inside a frame (the gallery) the time requestAnimationFrame passes
    // runs on another clock, and the glide would never start or end.
    const step = () => {
      if (following !== me || !card.isConnected) return;
      const t = dur ? Math.min(1, (performance.now() - t0) / dur) : 1;
      box.scrollTop += top() - (from + (to - from) * (1 - Math.pow(1 - t, 4)));
      if (t < 1 || moving()) requestAnimationFrame(step);     // to the end of the opening, however slow the phone
      else if (!settled) { settled = true; requestAnimationFrame(step); }
    };
    requestAnimationFrame(step);
  }

  /* ---------- Theme and the framed phone ---------- */
  const theme = () => root.getAttribute('data-theme');
  const other = () => (theme() === 'dark' ? 'light' : 'dark');  // for a piece drawn in the other theme: it keeps its own data-theme
  function setTheme(t) {
    root.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    root.querySelectorAll('[data-theme]').forEach((p) => p.setAttribute('data-theme', other()));
  }
  function fitDevice() {
    const device = $('device');
    const room = window.innerHeight - 48;
    const need = 844 + 2 * 11;
    device.style.setProperty('--fit', String(Math.min(1, room / need).toFixed(3)));
  }
  // A link to another screen of the prototype, keeping the theme and the sample account, if one is open.
  const href = (page, query) => `${page}?${new URLSearchParams({ u: user(), ...query, theme: theme() })}`;
  const go = (page, query) => { if (!EMBED) location.href = href(page, query); };

  // Pages crossfade into each other (styles.css, @view-transition). When the browser skips one, that is not an error.
  ['pageswap', 'pagereveal'].forEach((type) => addEventListener(type, (e) => { const v = e.viewTransition; if (v) [v.ready, v.finished, v.updateCallbackDone].forEach((x) => x?.catch(() => {})); }));

  function boot() {
    const t = params.get('theme');
    setTheme(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    wireSheet();
    if (!EMBED) { fitDevice(); window.addEventListener('resize', fitDevice); }
  }

  const FREE = 5;                                           // the stages open to everyone; the rest need a subscription
  return { FREE, $, params, EMBED, user, own, remember, fa, num, pct, esc, faText, ordinal, duration, TICK, RING, stateIcon, waiting, toast, announce,
    sheet, closeSheet, sheetOpen, menu, theme, other, setTheme, href, go, headBtn, tabHead, tabbar, bars, view, follow, boot, of };
})();
