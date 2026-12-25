/*
 * Gramma — the Learn tab: the path of stages (spec 1-MD/Gramma-04-Learning-Path.pdf, Figma frame 12:2).
 *
 * Reached stages are cards, the next few are only written on the paper, the rest stay unseen. One card is open
 * at a time; the current stage's card is open when the page opens. Learning is optional: the test can be taken directly.
 *
 * URL: path.html?u=<sample account>  at=<stage> come back to it  up=<stage> it was just passed
 *   v=V1..V6  s=S1..S11 open a sample of the spec's routes and states  theme=light|dark  embed=1
 */
(function () {
  'use strict';

  const A = window.GrammaApp, DB = window.GrammaDB, U = window.GrammaShell;
  const { $, fa, esc } = U;
  const el = { head: $('head'), body: $('body'), dock: $('dock'), tabs: $('tabs') };
  const AHEAD = 3;                                          // stages after the current one whose title is shown (spec, proposal 5)
  const CHEV = '<svg class="chev" width="20" height="20" aria-hidden="true"><use href="#i-chevron"/></svg>';
  const SAVED = '<svg class="is-saved" width="18" height="18" aria-label="ذخیره‌شده" role="img"><use href="#i-bookmark"/></svg>';
  const HERE = '<svg class="tick is-here" width="21" height="21" aria-hidden="true"><use href="#i-here"/></svg>';
  const icon = (id, size = 24) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;

  // The spec's routes and states, each on the sample account that shows it.
  const SAMPLE = {
    V1: { u: 'fresh' }, V2: { u: 'raha' }, V3: { u: 'raha', at: 43 }, V4: { u: 'raha', up: 96 }, V5: { u: 'raha', q: 'there' }, V6: { u: 'raha', saved: 1 },
    S1: { u: 'fresh', patch: { pos: 2 } }, S2: { u: 'fresh', patch: { failed: true } }, S3: { u: 'raha', at: 95 }, S4: { u: 'raha', at: 97 }, S5: { u: 'free' }, S6: { u: 'expired' },
    S7: { u: 'expired', q: '691' }, S8: { u: 'fresh', saved: 1 }, S9: { u: 'raha', phase: 'loading' }, S10: { u: 'raha', phase: 'error' }, S11: { u: 'done' }
  };
  const S = { acc: null, mode: 'path', query: '', open: null, phase: 'loading', code: null, up: null, keep: 0, about: null };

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
  const saveBtn = (n) => { const on = S.acc.saved.has(n); return `<button class="icon-btn" type="button" data-action="save" data-n="${n}" aria-pressed="${on}" aria-label="ذخیره مرحله">${icon('i-bookmark')}</button>`; };

  /* An open card is its own row with more under it: the number, the mark and the title keep the list's columns, and
   * what opens hangs from the title's edge. Nothing in it repeats the row. */
  const more = (fa1, note, actions, save = '') => `<div class="stg-more">
      <div class="stg-about"><div><p class="stg-fa">${esc(fa1)}</p>${note}</div>${save}</div>
      <div class="pair">${actions}</div>
    </div>`;
  const note = (text, kind = '') => `<p class="stg-note${kind}">${text}</p>`;

  function passedCard(n) {
    const locked = S.acc.locked(n);
    return more(A.stage(n).fa, note(`رکورد ${fa(S.acc.record(n))} از ${fa(1000)}`) + (locked ? note('برای مرور، اشتراکت رو تمدید کن.') : ''),
      locked ? btn('renew', 'تمدید اشتراک', 'btn-primary', n) : btn('test', 'بهبود رکورد', 'btn-primary', n) + btn('lesson', 'مرور آموزش', 'btn-quiet', n), saveBtn(n));
  }

  const markText = (n) => (S.acc.failed ? '<span class="sr-only">هنوز قبول نشدی</span>' : S.acc.locked(n) ? '<span class="sr-only">قفل</span>' : '');
  const markOf = (n) => (S.acc.failed ? U.TICK.wrong.replace('"tick"', '"tick is-wrong"') : S.acc.locked(n) ? icon('i-lock', 20) : HERE);
  function currentCard(n) {
    const { acc } = S, s = A.stage(n), locked = acc.locked(n), half = acc.pos > 0 && !acc.failed;
    const size = !s.real ? '' : half ? `، اسلاید ${fa(acc.pos + 1)} از ${fa(s.slides)}` : `، ${fa(s.slides)} اسلاید${S.about ? ` و ${fa(S.about)} سؤال` : ''}`;
    const line = locked ? note(acc.sub === 'expired' ? 'اشتراکت تموم شده. رکوردها و ذخیره‌هات سر جاشونن.' : `${fa(A.FREE)} مرحله رایگان رو گذروندی. ادامه مسیر اشتراک می‌خواد.`)
      : acc.failed ? note('هنوز قبول نشدی', ' is-wrong')
        : note(acc.passed === 0 && !half ? 'اول آموزش رو ببین یا مستقیم آزمون بده.' : `مرحله فعلی${size}`);
    const actions = locked ? btn('renew', acc.sub === 'expired' ? 'تمدید اشتراک' : 'مشاهده اشتراک‌ها', 'btn-primary', n)
      : acc.failed ? btn('test', 'تلاش دوباره', 'btn-primary', n) + btn('lesson', 'مرور آموزش', 'btn-quiet', n)
        : btn('lesson', half ? 'ادامه آموزش' : 'آموزش', 'btn-primary', n) + btn('test', 'شروع آزمون', 'btn-quiet', n);
    return `<div class="stg-row is-head"><span class="stg-num"><span class="sr-only">مرحله </span>${fa(n)}</span>${markOf(n)}<h2 class="stg-title" id="st-title" lang="en">${esc(s.title)}</h2></div>
      ${more(s.fa, line, actions.replace('<button', '<button aria-describedby="st-title"'))}`;
  }

  function row(n) {
    const { acc } = S, s = A.stage(n), open = S.open === n, id = `st-${n}`;
    const saved = acc.saved.has(n) ? SAVED : '', title = `<span class="stg-title" lang="en">${esc(s.title)}</span>`, num = `<span class="stg-num">${fa(n)}</span>`;
    if (n === acc.current) return `<li class="stg is-current${open ? ' is-open' : ''}${S.up === n - 1 ? ' is-new' : ''}" id="${id}" data-n="${n}">
        <div class="fold is-row${open ? '' : ' is-open'}"><div><button class="stg-row" type="button" data-open="${n}" aria-expanded="${open}" aria-controls="${id}-more">
          ${num}${markOf(n)}${markText(n)}${title}<span class="stg-end">${saved}مرحله فعلی</span>${CHEV}</button></div></div>
        <div class="fold is-more${open ? ' is-open' : ''}" id="${id}-more"><div>${currentCard(n)}</div></div>
      </li>`;
    if (n <= acc.passed) return `<li class="stg is-passed${open ? ' is-open' : ''}${S.up === n ? ' just-passed' : ''}" id="${id}" data-n="${n}">
        <button class="stg-row" type="button" data-open="${n}" aria-expanded="${open}" aria-controls="${id}-more">
          ${num}${U.TICK.right}<span class="sr-only">قبول شدی</span>${title}<span class="stg-end">${saved}<span><span class="sr-only">رکورد </span>${fa(acc.record(n))}</span></span>${CHEV}</button>
        <div class="fold is-more${open ? ' is-open' : ''}" id="${id}-more"><div>${open ? passedCard(n) : ''}</div></div>
      </li>`;
    return `<li class="stg is-locked" data-n="${n}"><button class="stg-row" type="button" data-shut="${n}">
        ${num}${icon('i-lock', 20)}<span class="sr-only">قفل</span>${title}</button></li>`;
  }

  const notice = (mark, title, text, action = '') => `<div class="notice enter"><div class="notice-mark">${U.stateIcon(mark)}</div><h2 class="notice-title">${title}</h2><p class="notice-text">${text}</p>${action}</div>`;
  const small = (action, label) => `<button class="btn btn-quiet notice-btn" type="button" data-action="${action}">${label}</button>`;

  function body() {
    if (S.phase === 'loading') return U.waiting('fetch', 'در حال آوردن مسیر…');
    if (S.phase === 'error') return notice('error', 'مسیر بارگذاری نشد', 'اینترنتت رو بررسی کن و دوباره امتحان کن.', small('reload', 'تلاش دوباره'));
    const { acc } = S, rows = list(), searching = S.mode === 'search' && latin(S.query);
    if (S.mode === 'saved' && !rows.length) return notice('saved', 'هنوز مرحله‌ای ذخیره نکردی', 'نشان کنار هر مرحله اون رو اینجا نگه می‌داره.', small('back', 'بازگشت به مسیر'));
    if (searching && !rows.length) return notice('search', 'مرحله‌ای پیدا نشد', 'فقط مرحله فعلی و قبلی‌ها جست‌وجو می‌شن.', small('clear', 'پاک کردن جست‌وجو'));
    let html = rows.map(row).join('');
    if (!searching && S.mode !== 'saved') {
      if (acc.current) {
        const last = Math.min(acc.total, acc.current + AHEAD);
        for (let n = acc.current + 1; n <= last; n++) html += row(n);
        if (last < acc.total) html += '<li class="path-more">بقیه مرحله‌ها با جلو رفتن پیدا می‌شن.</li>';
      } else html += `<li class="finish">${U.stateIcon('course')}<h2 class="verdict-title">مسیر رو تموم کردی</h2><p class="verdict-text">در هر ${fa(acc.total)} مرحله قبول شدی.</p>${btn('cert', 'دریافت گواهی', 'btn-primary', 0)}</li>`;
    }
    return `<ol class="path" role="list">${html}</ol>`;
  }

  function head() {
    const { acc } = S;
    if (S.mode === 'search') return `<div class="find-bar"><h1 class="sr-only" id="tab-title">جست‌وجو در مسیر</h1>
        <label class="find">${icon('i-search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="عنوان یا شماره مرحله" aria-label="جست‌وجوی عنوان یا شماره مرحله" value="${esc(S.query)}"></label>
        ${U.headBtn('i-close', 'بستن جست‌وجو', 'data-action="back"')}</div>`;
    if (S.mode === 'saved') return U.tabHead({ title: 'ذخیره‌شده‌ها', sub: acc.saved.size ? `${fa(acc.saved.size)} مرحله` : '', left: U.headBtn('i-back', 'بازگشت به مسیر', 'data-action="back"') });
    const ready = acc && S.phase === 'ready', tiers = ready ? Math.ceil(acc.total / A.PER_TIER) : 0, at = ready && acc.current ? Math.floor(acc.passed / A.PER_TIER) : tiers;
    return U.tabHead({ title: 'مسیر یادگیری', sub: ready ? `${fa(acc.passed)} از ${fa(acc.total)} مرحله` : '',
      left: U.headBtn('i-search', 'جست‌وجو', 'data-action="search"', !ready), right: U.headBtn('i-bookmark', 'ذخیره‌شده‌ها', 'data-action="saved"', !ready) })
      + (ready ? `<div class="segments is-tiers" role="img" aria-label="طبقه ${fa(Math.min(at + 1, tiers))} از ${fa(tiers)}">${Array.from({ length: tiers }, (_, i) => `<span class="${i < at ? 'is-done' : i === at ? 'is-current' : ''}"></span>`).join('')}</div>` : '');
  }

  /* ---------- Rendering and place ---------- */
  function render(what = 'all') {
    if (what === 'all') el.head.innerHTML = head();
    el.body.innerHTML = body();
    edge();
    sync();
  }
  const card = (n) => document.getElementById(`st-${n}`);
  // Where the drawn phone is scaled down, screen distances are scaled too.
  const ratio = () => el.body.getBoundingClientRect().height / el.body.offsetHeight || 1;
  const topOf = (node) => (node.getBoundingClientRect().top - el.body.getBoundingClientRect().top) / ratio();
  function show(n, gap = 76) { const c = card(n); if (c) for (let i = 0; i < 2; i++) el.body.scrollTop += topOf(c) - gap; }   // 76: one row above stays in sight
  // "مرحله فعلی": only on the path, and only while that card is out of sight.
  function edge() {
    el.head.toggleAttribute('data-edge', el.body.scrollTop > 2);
    const cur = S.phase === 'ready' && S.mode === 'path' && S.acc.current ? card(S.acc.current) : null;
    let dir = '';
    if (cur) { const t = topOf(cur), h = cur.offsetHeight; dir = t > el.body.clientHeight - 40 ? 'down' : t + h < 40 ? 'up' : ''; }
    if ((el.dock.dataset.dir || '') === dir) return;
    el.dock.dataset.dir = dir;
    el.dock.innerHTML = dir ? `<button class="jump" type="button" data-action="now"${dir === 'up' ? ' data-up' : ''}>مرحله فعلی${icon('i-chevron', 18)}</button>` : '';
  }

  // One open card. The closing and the opening one move together, and the opening one stays in view.
  function openStage(n) {
    const was = S.open;
    if (n === was) { if (n === S.acc.current) return; n = null; }
    S.open = n;
    const set = (k, on) => {
      const c = card(k); if (!c) return;
      c.classList.toggle('is-open', on);
      c.querySelector('.stg-row').setAttribute('aria-expanded', String(on));
      const fold = c.querySelector('.is-more');
      if (on && k !== S.acc.current) { fold.firstElementChild.innerHTML = passedCard(k); void fold.offsetHeight; }
      fold.classList.toggle('is-open', on);
      c.querySelector('.is-row')?.classList.toggle('is-open', !on);
    };
    if (was) set(was, false);
    if (!n) return;
    set(n, true);
    const c = card(n), own = n === S.acc.current;
    U.follow(el.body, c, (own ? 0 : 48) + c.querySelector('.is-more').firstElementChild.scrollHeight + 16, own || S.mode !== 'path' || !S.acc.current ? 16 : 68);   // 68: clear of the "مرحله فعلی" pill
    if (own) c.querySelector('.btn-primary').focus({ preventScroll: true });      // its own row folds away
  }

  /* ---------- Actions ---------- */
  function content(page, n, extra) {
    if (A.stage(n).real) U.go(page, { lesson: n, ...extra });
    else U.toast(`محتوای مرحله ${fa(n)} هنوز در دیتابیس نیست.`);
  }
  const mode = (m) => { if (S.mode === 'path') S.keep = el.body.scrollTop; S.mode = m; S.query = ''; S.back = S.open; S.open = null; render(); el.body.scrollTop = 0; };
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
    search: () => { mode('search'); $('q').focus(); },
    saved: () => { mode('saved'); el.body.focus({ preventScroll: true }); },
    back: () => { S.mode = 'path'; S.query = ''; S.open = S.back ?? S.acc.current; render(); el.body.scrollTop = S.keep; edge(); },
    clear: () => { S.query = ''; $('q').value = ''; render('body'); $('q').focus(); },
    save: (n) => {
      const on = !S.acc.saved.has(n), place = el.body.scrollTop;
      S.acc.save(n, on);
      if (S.mode === 'saved' && !on) {                       // it leaves the list, with time to take it back
        const at = list().filter((k) => k < n).length; S.open = null;
        render(); el.body.scrollTop = place;
        ([...el.body.querySelectorAll('button.stg-row')].slice(0, at + 1).pop() || el.body).focus({ preventScroll: true });   // its button left with it
        U.toast(`مرحله ${fa(n)} از ذخیره‌ها حذف شد.`, { label: 'بازگردانی', run: () => { S.acc.save(n, true); render(); el.body.scrollTop = place; card(n)?.querySelector('.stg-row').focus({ preventScroll: true }); } });
        return;
      }
      const c = card(n), end = c.querySelector('.stg-end'), b = c.querySelector('[data-action="save"]');
      b.setAttribute('aria-pressed', String(on));
      end.querySelector('.is-saved')?.remove();
      if (on) end.insertAdjacentHTML('afterbegin', SAVED);
      U.toast(on ? `مرحله ${fa(n)} ذخیره شد.` : `مرحله ${fa(n)} از ذخیره‌ها حذف شد.`);
    }
  };
  $('screen').addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]'), o = e.target.closest('[data-open]'), x = e.target.closest('[data-shut]');
    if (a) ACTIONS[a.dataset.action]?.(Number(a.dataset.n));
    else if (o) openStage(Number(o.dataset.open));
    else if (x) U.toast(`برای باز شدنش، اول مرحله ${fa(S.acc.current)} رو بگذرون.`);
  });
  el.head.addEventListener('input', (e) => {
    S.query = e.target.value; S.open = null; render('body'); el.body.scrollTop = 0;
    if (latin(S.query)) { const k = list().length; U.announce(k ? `${fa(k)} مرحله پیدا شد` : 'مرحله‌ای پیدا نشد'); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.mode !== 'path') ACTIONS.back(); });
  el.body.addEventListener('scroll', edge, { passive: true });

  /* ---------- Opening the page ---------- */
  async function open({ u, at, up, q, saved, patch, phase }) {
    Object.assign(S, { mode: 'path', query: '', open: null, up: null, phase: 'loading', acc: null });
    el.tabs.innerHTML = U.tabbar('learn');
    if (phase === 'loading') { render(); return; }
    render();
    try {
      if (phase === 'error') throw new Error('sample');
      await A.load();
      const acc = A.account(u, patch);
      S.about = null;
      if (acc.current && A.stage(acc.current).real) S.about = (await DB.test(acc.current).catch(() => null))?.assessment.size ?? null;
      S.acc = acc; S.phase = 'ready';
    } catch { S.acc = { id: u }; S.phase = 'error'; render(); return; }
    const { acc } = S;
    up = Number(up); at = Number(at);
    if (up && up === acc.passed && acc.current) S.up = up;
    S.open = at && at <= acc.passed ? at : acc.current;
    if (q) { S.mode = 'search'; S.query = q; S.open = null; }
    if (saved) { S.mode = 'saved'; S.open = null; }
    render();
    if (S.mode === 'path') { if (acc.current || at) show(S.open || acc.current); else el.body.scrollTop = el.body.scrollHeight; edge(); }
    if (S.up) U.announce(`مرحله ${fa(acc.current)} باز شد`);
  }

  /* ---------- Review panel ---------- */
  const syncPanel = A.panel({
    title: 'پیش‌نمایش مسیر یادگیری',
    note: 'این پنل در اپ نیست. «خودم» پیشرفت واقعی همین مرورگره. مرحله‌های ۱ تا ۵ درس و آزمون واقعی دارن؛ عنوان بقیه مرحله‌ها و حساب‌ها نمونه‌ن.',
    routes: [['V1', 'شروع'], ['V2', 'ادامه'], ['V3', 'بازگشت'], ['V4', 'پیشروی'], ['V5', 'جست‌وجو'], ['V6', 'ذخیره‌ها']],
    states: [['S1', 'آموزش نیمه‌کاره'], ['S2', 'رد شده'], ['S3', 'قبول شده'], ['S4', 'مرحله آینده'], ['S5', 'پایان رایگان'], ['S6', 'اشتراک تمام‌شده'], ['S7', 'بدون نتیجه'], ['S8', 'بدون ذخیره'], ['S9', 'بارگذاری'], ['S10', 'خطا'], ['S11', 'پایان مسیر']],
    pick: (code) => { if (code) visit({ [code[0] === 'V' ? 'v' : 's']: code }); else sync(); },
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
