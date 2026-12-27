/*
 * Gramma — the Learn tab: the path of stages (spec 1-MD/Gramma-04-Learning-Path.pdf, Figma frame 12:2).
 *
 * Reached stages are cards, the next few are the same cards switched off, the rest stay unseen. One card is open
 * at a time; the current stage's card is open when the page opens. Learning is optional: the test can be taken directly.
 *
 * URL: path.html?u=<sample account>  at=<stage> come back to it  up=<stage> it was just passed
 *   view=saved|level|map|streak|stats  what the ⋮ menu opens: the first three are pages over the path, a step in the
 *   browser's history each; the last two fit one card, so they are sheets
 *   v=V1..V6  s=S1..S11, T1..T6 open a sample of the spec's routes and states  theme=light|dark  embed=1
 */
(function () {
  'use strict';

  const A = window.GrammaApp, V = window.GrammaAvatar, U = window.GrammaShell, T = window.GrammaTrack;
  const { $, esc, of } = U;
  const fa = (n) => String(n);                              // English titles, so English digits on this page
  const el = { head: $('head'), body: $('body'), dock: $('dock'), tabs: $('tabs') };
  const AHEAD = 3;                                          // stages after the current one whose title is shown (spec, proposal 5)
  const HERE = '<svg class="tick is-here" width="21" height="21" aria-hidden="true"><use href="#i-here"/></svg>';
  const icon = (id, size = 24) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;

  // The spec's routes and states, each on the sample account that shows it.
  const SAMPLE = {
    V1: { u: 'fresh' }, V2: { u: 'raha' }, V3: { u: 'raha', at: 43 }, V4: { u: 'raha', up: 96 }, V5: { u: 'raha', q: 'there' }, V6: { u: 'raha', view: 'saved' },
    S1: { u: 'fresh', patch: { pos: 2 } }, S2: { u: 'fresh', patch: { failed: true } }, S3: { u: 'raha', at: 95 }, S4: { u: 'raha', at: 97 }, S5: { u: 'free' }, S6: { u: 'expired' },
    S7: { u: 'expired', q: '691' }, S8: { u: 'fresh', view: 'saved' }, S9: { u: 'raha', phase: 'loading' }, S10: { u: 'raha', phase: 'error' }, S11: { u: 'done' },
    T1: { u: 'raha', menu: 1 }, T2: { u: 'raha', view: 'streak' }, T3: { u: 'raha', view: 'level' }, T4: { u: 'raha', view: 'stats' }, T5: { u: 'raha', view: 'map' }, T6: { u: 'raha', view: 'map', pick: 96 }
  };
  const S = { acc: null, mode: 'path', query: '', open: null, phase: 'loading', code: null, up: null, keep: null, goto: null };
  const PAGES = { saved: 'ذخیره‌شده‌ها', level: 'سطح', map: 'نقشه' };   // the views that take the path's place

  /* ---------- Which stages are shown ---------- */
  const reached = () => S.acc.current || S.acc.total;       // the furthest stage whose content may be named
  const latin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[’‘]/g, "'").replace(/‌/g, ' ').trim().toLowerCase();
  function list() {
    const { acc } = S, all = Array.from({ length: reached() }, (_, i) => i + 1);
    if (S.mode === 'saved') return all.filter((n) => acc.saved.has(n));
    const q = latin(S.query);
    if (S.mode === 'search' && q) {
      if (/^\d+$/.test(q)) return all.filter((n) => n === Number(q));      // a number is a whole stage number: 12 is not 112
      return all.filter((n) => { const s = A.stage(n); return latin(`${s.title} ${s.fa}`).includes(q); });
    }
    return all;
  }

  /* ---------- Cards ---------- */
  const btn = (action, label, kind, n) => `<button class="btn ${kind}" type="button" data-action="${action}" data-n="${n}">${label}</button>`;

  /* Every stage is one card with one head: its number, its title and one icon for its state. An open card is the same
   * head with more under it, from the title's edge. The title is only in English: its Persian is
   * for the search. No record and no bookmark: those are in the results and the lesson. */
  const more = (note, actions) => `<div class="stg-more">
      <div class="stg-about">${note}</div>
      <div class="pair">${actions}</div>
    </div>`;
  const note = (text, kind = '') => `<p class="stg-note${kind}">${text}</p>`;
  const sizeOf = (s) => note(`${s.slides} اسلاید${s.questions ? `، ${s.questions} سؤال` : ''}`);

  function passedCard(n) {
    const locked = S.acc.locked(n), s = A.stage(n);
    return more(sizeOf(s),
      locked ? btn('renew', 'تمدید اشتراک', 'btn-primary', n) : btn('test', 'بهبود رکورد', 'btn-primary', n) + btn('lesson', 'مرور آموزش', 'btn-quiet', n));
  }

  // The icon at the end of the head, and the same thing in words
  const said = (html, text) => `<span class="stg-mark">${html}<span class="sr-only">${text}</span></span>`;
  const LOCK = icon('i-lock', 20), CROSS = U.TICK.wrong.replace('"tick"', '"tick is-wrong"');
  const markOf = (n) => {
    const { acc } = S;
    if (n <= acc.passed) return said(U.TICK.right, 'قبول شدی');
    if (n > acc.current) return said(LOCK, 'قفل');
    return acc.failed ? said(CROSS, 'مرحله فعلی، قبول نشدی') : acc.locked(n) ? said(LOCK, 'مرحله فعلی، قفل') : said(HERE, 'مرحله فعلی');
  };
  function currentCard(n) {
    const { acc } = S, s = A.stage(n), locked = acc.locked(n), half = acc.pos > 0 && !acc.failed;
    const line = locked ? note(acc.sub === 'expired' ? 'اشتراکت تموم شده' : `${A.FREE} مرحله رایگان تموم شد`)
      : acc.failed ? note('قبول نشدی', ' is-wrong')
        : half ? note(`اسلاید ${of(acc.pos + 1, s.slides)}`) : sizeOf(s);
    const actions = locked ? btn('renew', acc.sub === 'expired' ? 'تمدید اشتراک' : 'مشاهده اشتراک‌ها', 'btn-primary', n)
      : acc.failed ? btn('test', 'تلاش دوباره', 'btn-primary', n) + btn('lesson', 'مرور آموزش', 'btn-quiet', n)
        : btn('lesson', half ? 'ادامه آموزش' : 'آموزش', 'btn-primary', n) + btn('test', 'شروع آزمون', 'btn-quiet', n);
    return more(line, actions);
  }

  const cardOf = (n) => (n === S.acc.current ? currentCard(n) : passedCard(n));
  function row(n) {
    const { acc } = S, open = S.open === n, id = `st-${n}`, wide = String(n).length;
    const head = `<span class="stg-num">${fa(n)}</span><span class="stg-title" lang="en">${esc(A.stage(n).title)}</span>${markOf(n)}`;
    if (n > reached()) return `<li class="stg is-locked" data-n="${n}" data-len="${wide}"><button class="stg-row" type="button" data-shut="${n}" aria-disabled="true">${head}</button></li>`;
    const kind = n === acc.current ? `is-current${S.up === n - 1 ? ' is-new' : ''}` : `is-passed${S.up === n ? ' just-passed' : ''}`;
    return `<li class="stg ${kind}${open ? ' is-open' : ''}" id="${id}" data-n="${n}" data-len="${wide}">
        <button class="stg-row" type="button" data-open="${n}" aria-expanded="${open}" aria-controls="${id}-more">${head}</button>
        <div class="fold is-more${open ? ' is-open' : ''}" id="${id}-more"><div>${open ? cardOf(n) : ''}</div></div>
      </li>`;
  }

  const notice = (mark, title, text, action = '') => `<div class="notice enter"><div class="notice-mark">${U.stateIcon(mark)}</div><h2 class="notice-title">${title}</h2><p class="notice-text">${text}</p>${action}</div>`;
  const small = (action, label) => `<button class="btn btn-quiet notice-btn" type="button" data-action="${action}">${label}</button>`;

  function body() {
    if (S.phase === 'loading') return U.waiting('fetch', 'در حال آوردن مسیر…');
    if (S.phase === 'error') return notice('error', 'مسیر بارگذاری نشد', 'اینترنتت رو بررسی کن.', small('reload', 'تلاش دوباره'));
    if (S.mode === 'level') return T.level(S.acc);
    if (S.mode === 'map') return T.map.html();
    const { acc } = S, rows = list(), searching = S.mode === 'search' && latin(S.query);
    if (S.mode === 'saved' && !rows.length) return notice('saved', 'ذخیره‌ای نداری', 'نشان ذخیره بالای هر درسه.', small('back', 'بازگشت به مسیر'));
    if (searching && !rows.length) return notice('search', 'مرحله‌ای پیدا نشد', 'فقط تا مرحله فعلی جست‌وجو می‌شه.', small('clear', 'پاک کردن جست‌وجو'));
    let html = rows.map(row).join('');
    if (!searching && S.mode !== 'saved') {
      if (acc.current) {
        const last = Math.min(acc.total, acc.current + AHEAD);
        for (let n = acc.current + 1; n <= last; n++) html += row(n);
      } else html += `<li class="finish">${U.stateIcon('course')}<h2 class="verdict-title">مسیر رو تموم کردی</h2>${btn('cert', 'دریافت گواهی', 'btn-primary', 0)}</li>`;
    }
    return `<ol class="path" role="list">${html}</ol>`;
  }

  function head() {
    const { acc } = S;
    if (S.mode === 'search') return `<div class="find-bar"><h1 class="sr-only" id="tab-title">جست‌وجو در مسیر</h1>
        <div class="find"><label>${icon('i-search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="عنوان یا شماره مرحله" aria-label="جست‌وجوی عنوان یا شماره مرحله" value="${esc(S.query)}"></label>${U.headBtn('i-close', 'بستن جست‌وجو', 'data-action="back"')}</div></div>`;
    if (PAGES[S.mode]) return U.tabHead({ title: PAGES[S.mode], left: U.headBtn('i-back', 'بازگشت به مسیر', 'data-action="back"') });
    const ready = acc && S.phase === 'ready', tiers = ready ? Math.ceil(acc.total / A.PER_TIER) : 0, at = ready && acc.current ? Math.floor(acc.passed / A.PER_TIER) : tiers;
    return U.tabHead({ title: 'مسیر یادگیری',
      left: U.headBtn('i-search', 'جست‌وجو', 'data-action="search"', !ready), right: U.headBtn('i-more', 'بیشتر', 'data-action="menu" aria-haspopup="menu" aria-expanded="false"', !ready) })
      + (ready ? `<div class="segments is-tiers" role="img" aria-label="سطح ${fa(Math.min(at + 1, tiers))} از ${fa(tiers)}، ${fa(acc.passed)} مرحله از ${fa(acc.total)}">${Array.from({ length: tiers }, (_, i) => `<span class="${i < at ? 'is-done' : i === at ? 'is-current' : ''}"></span>`).join('')}</div>` : '');
  }

  /* ---------- Rendering and place ---------- */
  function render(what = 'all') {
    if (what === 'all') el.head.innerHTML = head();
    el.body.innerHTML = body();
    el.body.classList.toggle('has-dock', S.mode === 'map');
    if (S.mode === 'map') { el.dock.dataset.dir = 'map'; el.dock.innerHTML = T.map.dock(); T.map.draw(el.body); }
    if (S.mode === 'level') V.paint(el.body);
    U.bars();
    edge();
    sync();
  }
  const card = (n) => document.getElementById(`st-${n}`);
  const topOf = (node) => { const v = U.view(el.body); return (node.getBoundingClientRect().top - v.top) / v.k; };   // from the header's edge
  function show(n, gap = 76) { const c = card(n); if (c) for (let i = 0; i < 2; i++) el.body.scrollTop += topOf(c) - gap; }   // 76: one row above stays in sight
  // "مرحله فعلی": only on the path, and only while that card is out of sight.
  function edge() {
    if (S.mode === 'map') return;                           // the dock is the chosen stage's
    const room = U.view(el.body).height;
    const cur = S.phase === 'ready' && S.mode === 'path' && S.acc.current ? card(S.acc.current) : null;
    let dir = '';
    if (cur) { const t = topOf(cur), h = cur.offsetHeight; dir = t > room - 40 ? 'down' : t + h < 40 ? 'up' : ''; }
    if ((el.dock.dataset.dir || '') === dir) return;
    el.dock.dataset.dir = dir;
    el.dock.innerHTML = dir ? `<button class="jump" type="button" data-action="now"${dir === 'up' ? ' data-up' : ''}>مرحله فعلی${icon('i-chevron', 18)}</button>` : '';
  }

  // One open card. The closing and the opening one move together, and the opening one stays in view.
  function openStage(n) {
    const was = S.open;
    if (n === was) n = null;
    S.open = n;
    const set = (k, on) => {
      const c = card(k); if (!c) return;
      c.classList.toggle('is-open', on);
      c.querySelector('.stg-row').setAttribute('aria-expanded', String(on));
      const fold = c.querySelector('.is-more');
      if (on) { fold.firstElementChild.innerHTML = cardOf(k); void fold.offsetHeight; }
      fold.classList.toggle('is-open', on);
    };
    if (was) set(was, false);
    if (!n) return;
    set(n, true);
    const c = card(n), own = n === S.acc.current;
    U.follow(el.body, c, 48 + c.querySelector('.is-more').firstElementChild.scrollHeight + 16, own || S.mode !== 'path' || !S.acc.current ? 16 : 68);   // 68: clear of the "مرحله فعلی" pill
  }

  /* ---------- Actions ---------- */
  function content(page, n, extra) {
    if (A.stage(n).real) U.go(page, { lesson: n, ...extra });
    else U.toast(`محتوای مرحله ${fa(n)} هنوز در دیتابیس نیست.`);
  }
  // Going into a view and coming back to the same place on the path, or to the stage picked on the map (S.goto)
  function enter(m, push = true) {
    if (S.mode === 'path') { S.keep = el.body.scrollTop; S.back = S.open; }
    Object.assign(S, { mode: m, query: '', open: null });
    if (push && PAGES[m] && !U.EMBED) history.pushState({ view: m }, '', address(m));
    if (m === 'map') T.map.open(S.acc, S.pick);
    render(); el.body.scrollTop = 0;
    if (m === 'map') T.map.centre(el.body, el.dock);
    if (PAGES[m]) el.body.focus({ preventScroll: true });
  }
  function address(view) {
    const q = new URLSearchParams(location.search);
    ['v', 's', 'at', 'up', 'view'].forEach((k) => q.delete(k));
    if (S.acc.id !== 'me') q.set('u', S.acc.id);
    if (view) q.set('view', view);
    return `?${q}`;
  }
  function home() {
    const n = S.goto, first = S.keep === null;              // first: this view was opened by its address, before the path
    Object.assign(S, { mode: 'path', query: '', goto: null, pick: null, open: n || (first ? S.acc.current : S.back) });
    render();
    if (n || first) show(n || S.acc.current || S.acc.total); else el.body.scrollTop = S.keep;
    edge();
    if (n) card(n)?.querySelector('.stg-row').focus({ preventScroll: true });
  }
  function leave() {
    if (PAGES[S.mode] && history.state?.view) { history.back(); return; }
    if (PAGES[S.mode] && !U.EMBED) { S.code = null; history.replaceState(null, '', address()); }
    home();
  }
  window.addEventListener('popstate', () => {
    if (S.phase !== 'ready') return;
    U.closeSheet(null, true);
    const v = new URLSearchParams(location.search).get('view');
    if (PAGES[v]) enter(v, false); else if (S.mode !== 'path') home();
  });
  const sheet = (title, html) => { U.sheet({ title, body: html, actions: [{ id: 'close', label: 'بستن', kind: 'btn-quiet' }] }); V.paint($('sheet')); };
  const VIEWS = { streak: () => sheet('استریک', T.streak(S.acc)), stats: () => sheet('عملکرد', T.stats(S.acc)), ...Object.fromEntries(Object.keys(PAGES).map((m) => [m, () => enter(m)])) };
  function picked(focus) {                                  // another stage on the map
    T.map.draw(el.body); el.dock.innerHTML = T.map.dock();
    if (!T.map.inSight(el.body, el.dock)) T.map.centre(el.body, el.dock);
    if (focus) (el.dock.querySelector(`[data-action="step"][data-n="${focus}"]:not(:disabled)`) || el.dock.querySelector('button')).focus({ preventScroll: true });
    U.announce(el.dock.querySelector('.stg-fa').textContent);
  }
  const ACTIONS = {
    lesson: (n) => { const a = S.acc; content('index.html', n, n <= a.passed || a.failed ? { v: 'V3' } : a.pos > 0 ? { v: 'V2', slide: a.pos + 1 } : { v: 'V1' }); },
    test: (n) => content('test.html', n),
    renew: () => U.toast('در اپ: صفحه اشتراک باز می‌شه.'),
    cert: () => U.go('profile.html', { page: 'cert' }),
    reload: () => { S.code = null; open({ u: S.acc?.id }); },
    now: () => {
      const n = S.acc.current, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const c = card(n); if (S.open !== n) { S.open = n; render('body'); }
      el.body.scrollTo({ top: el.body.scrollTop + topOf(card(n) || c) - 76, behavior: still ? 'auto' : 'smooth' });
    },
    search: () => { enter('search'); $('q').focus(); },
    menu: () => U.menu(el.head.querySelector('[data-action="menu"]'), T.menu(S.acc), 'یادگیری').then((id) => VIEWS[id]?.()),
    stage: (n) => { S.goto = n; leave(); },
    step: (n) => { T.map.step(n); picked(n); },
    zoom: (n) => { T.map.zoom(n); render(); T.map.centre(el.body, el.dock); (el.body.querySelector(`[data-action="zoom"][data-n="${n}"]:not(:disabled)`) || el.body.querySelector('[data-action="zoom"]:not(:disabled)')).focus({ preventScroll: true }); },   // at the last step focus moves to the other button
    back: () => leave(),
    clear: () => { S.query = ''; $('q').value = ''; render('body'); $('q').focus(); }
  };
  $('screen').addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]'), o = e.target.closest('[data-open]'), x = e.target.closest('[data-shut]');
    if (a) ACTIONS[a.dataset.action]?.(Number(a.dataset.n));
    else if (o) openStage(Number(o.dataset.open));
    else if (S.mode === 'map') { if (T.map.hit(e)) picked(); }
    else if (x) U.toast(`اول مرحله ${S.acc.current} رو قبول شو.`);
  });
  el.head.addEventListener('input', (e) => {
    S.query = e.target.value; S.open = null; render('body'); el.body.scrollTop = 0;
    if (latin(S.query)) { const k = list().length; U.announce(k ? `${fa(k)} مرحله پیدا شد` : 'مرحله‌ای پیدا نشد'); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.mode !== 'path') ACTIONS.back(); });
  el.body.addEventListener('scroll', edge, { passive: true });
  window.addEventListener('resize', () => { if (S.mode === 'map') T.map.draw(el.body); });

  /* ---------- Opening the page ---------- */
  async function open({ u, at, up, q, view, pick, menu, patch, phase }) {
    Object.assign(S, { mode: 'path', query: '', open: null, up: null, keep: null, pick: pick || null, phase: 'loading', acc: null });
    el.tabs.innerHTML = U.tabbar('learn');
    if (phase === 'loading') { render(); return; }
    render();
    try {
      if (phase === 'error') throw new Error('sample');
      await A.load();
      const acc = A.account(u, patch);
      S.acc = acc; S.phase = 'ready';
    } catch { S.acc = { id: u }; S.phase = 'error'; render(); return; }
    const { acc } = S;
    up = Number(up); at = Number(at);
    if (up && up === acc.passed && acc.current) S.up = up;
    S.open = at && at <= acc.passed ? at : acc.current;
    if (q) { S.mode = 'search'; S.query = q; S.open = null; }
    if (PAGES[view]) { enter(view, false); S.keep = null; return; }
    render();
    if (S.mode === 'path') { if (acc.current || at) show(S.open || acc.current); else el.body.scrollTop = el.body.scrollHeight; edge(); }
    if (view) VIEWS[view]?.();
    if (menu) ACTIONS.menu();
    if (S.up) U.announce(`مرحله ${fa(acc.current)} باز شد`);
  }

  /* ---------- Review panel ---------- */
  const syncPanel = A.panel({
    title: 'پیش‌نمایش مسیر یادگیری',
    note: 'این پنل در اپ نیست. «خودم» پیشرفت واقعی همین مرورگره. مرحله‌های ۱ تا ۵ درس و آزمون واقعی دارن؛ عنوان بقیه مرحله‌ها و حساب‌ها نمونه‌ن.',
    routes: [['V1', 'شروع'], ['V2', 'ادامه'], ['V3', 'بازگشت'], ['V4', 'پیشروی'], ['V5', 'جست‌وجو'], ['V6', 'ذخیره‌ها']],
    states: [['S1', 'آموزش نیمه‌کاره'], ['S2', 'رد شده'], ['S3', 'قبول شده'], ['S4', 'مرحله آینده'], ['S5', 'پایان رایگان'], ['S6', 'اشتراک تمام‌شده'], ['S7', 'بدون نتیجه'], ['S8', 'بدون ذخیره'], ['S9', 'بارگذاری'], ['S10', 'خطا'], ['S11', 'پایان مسیر'], ['T1', 'منوی سه‌نقطه'], ['T2', 'استریک'], ['T3', 'سطح'], ['T4', 'عملکرد'], ['T5', 'نقشه'], ['T6', 'پیکسل انتخاب‌شده']],
    pick: (code) => { if (code) visit({ [code[0] === 'V' ? 'v' : 's']: code }); else { sync(); if (S.mode === 'map') T.map.draw(el.body); } },
    who: (id) => visit(id === 'me' ? {} : { u: id })
  });
  // The panel opens a sample by its address, so that a reload, the tabs and a shared link show the same one.
  function visit(q) { location.replace(`path.html?${new URLSearchParams({ ...q, theme: U.theme() })}`); }
  function sync() {
    syncPanel({ id: S.acc?.id || 'me', code: S.code });
    if (S.phase === 'ready') el.tabs.innerHTML = U.tabbar('learn');
  }

  U.boot();
  const p = Object.fromEntries(U.params), code = p.v || p.s;
  S.code = SAMPLE[code] ? code : null;
  const start = SAMPLE[code] ? { ...SAMPLE[code] } : p;
  if (SAMPLE[code]) U.params.set('u', start.u);               // the tabs and the lesson keep this sample account
  open({ ...start, u: start.u });
})();
