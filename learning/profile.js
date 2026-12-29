/*
 * Gramma — the Profile tab (spec 1-MD/Gramma-06-Profile.pdf) and choosing a character (Gramma-07-Avatar.pdf).
 *
 * One page, several views: your own profile, somebody's public one (?user=…, from the ranking), and the pages under
 * your own: stats, medals, cert, edit (name and character), effect. Going into one of them is a step in the browser's
 * history, so back always returns to the same place. The level, streak, performance and map belong to a learning track
 * (track.js, opened from the Learn tab's ⋮ menu); here each track has only its summary.
 *
 * URL: profile.html?u=<sample account>  user=<rival>  page=<view>  v=V1, V2, V4..V6  s=S1..S12, C1, C3, C4  theme  embed=1
 */
(function () {
  'use strict';

  const A = window.GrammaApp, V = window.GrammaAvatar, U = window.GrammaShell, T = window.GrammaTrack;
  const { $, fa, num, esc, pct } = U, { tile } = T;
  const el = { head: $('head'), body: $('body'), dock: $('dock'), tabs: $('tabs') };
  const icon = (id, size = 24) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const DASH = '–', MEDAL = { gold: 'طلا', silver: 'نقره', bronze: 'برنز' };

  const SAMPLE = {
    V1: { u: 'raha' }, V2: { u: 'raha', user: 'p5' }, V4: { u: 'raha', page: 'stats' }, V5: { u: 'raha', page: 'medals' }, V6: { u: 'done', page: 'cert' },
    S1: { u: 'fresh' }, S2: { u: 'fresh', patch: { streak: [2, 2], stats: { acc: 50, sec: 19, first: 0, min: 34 }, failed: true } }, S3: { u: 'free' }, S4: { u: 'raha', patch: { rank: 101, score: 99600 }, climb: 1 },
    S6: { u: 'expired' }, S7: { u: 'free', page: 'stats', few: 1 }, S8: { u: 'done' }, S9: { u: 'done', page: 'cert', name: 'ترانه رستگار' }, S10: { u: 'done', page: 'cert', name: 'ترانه رستگار', issued: 1 },
    S11: { u: 'done', patch: { total: 1240 } }, S12: { u: 'raha', broken: 1, to: '#t-learn' },
    C1: { u: 'raha', page: 'edit' }, C3: { u: 'raha', page: 'effect' }, C4: { u: 'raha', page: 'demo' }
  };
  const S = { acc: null, who: null, page: 'home', code: null, opt: {}, days: 30, char: null, name: '', cert: { name: '', step: 'form' }, tops: {} };

  /* ---------- Shared pieces ---------- */
  const who = (p, title, text) => `<section class="verdict is-who" aria-label="هویت">${V.figure({ char: p.char, tier: p.tier, rank: p.rank }, { size: 192 })}<h2 class="verdict-title">${title}</h2><p class="verdict-text">${text}</p></section>`;
  // A part of the page: its title on the paper with one way further, its card under it, like the answers under the results
  const part = (id, title, more, card) => `<section class="part" aria-labelledby="${id}"><div class="part-head"><h2 class="part-title" id="${id}">${title}</h2>${more}</div>${card}</section>`;
  const line = (label, value, attr) => `<button class="line" type="button" ${attr}>${label}<span>${value}</span></button>`;
  function medals(m, tag = 'div') {
    return `<div class="tiles is-3">${['gold', 'silver', 'bronze'].map((k) =>
      `<${tag} class="tile has-medal" ${tag === 'button' ? 'type="button" data-page="medals"' : ''}>${V.medal(k)}<span><small>${MEDAL[k]}</small><b>${fa(m[k])}</b></span></${tag}>`).join('')}</div>`;
  }

  /* ---------- Views ---------- */
  const fail = (what) => `<p class="strip"><span>${what} بارگذاری نشد</span><button class="chip-btn" type="button" data-act="again">تلاش دوباره</button></p>`;
  function home() {
    const p = S.who, own = p === S.acc, a = S.acc;
    const learn = part('t-learn', 'یادگیری', '', S.opt.broken ? `<div class="card">${fail('خلاصه')}</div>` : A.TRACKS.map((t) => T.summary(t, t.data(p), own)).join(''));
    let html = who(p, esc(p.name), `<bdi lang="en" dir="ltr">@${esc(p.handle)}</bdi>`)
      + `<section class="score" aria-labelledby="t-score">
        <div class="score-head"><h2 class="score-title" id="t-score">امتیاز جهانی</h2>${own && p.score ? '<button class="score-more" type="button" data-page="stats">نمودارها</button>' : ''}</div>
        <p class="score-num"><b>${p.score ? num(p.score) : DASH}</b></p>
        <div class="tiles">${own ? tile('رتبه جهانی', p.rank ? num(p.rank) : DASH, 'a', `href="${esc(U.href('rank.html', { me: 1 }))}"`) : tile('رتبه جهانی', num(p.rank))}${tile('پاداش مدال‌ها', p.medals.bonus ? pct(p.medals.bonus) : DASH)}</div>${medals(p.medals, own ? 'button' : 'div')}</section>`;
    if (!own) return `<div class="prof">${html}${learn}${p.passed >= A.TOTAL ? '<section class="card"><p class="line">گواهی پایان دوره<span>صادر شده</span></p></section>' : ''}</div>`;
    if (!a.passed) html += `<a class="btn btn-primary is-link" href="${esc(U.href('path.html', {}))}">${a.failed || a.streak[0] ? 'ادامه یادگیری' : 'شروع یادگیری'}</a>`;
    html += learn;
    const sub = { active: `تا ${A.faDate(Date.now() + 74 * 86400000)}`, none: 'رایگان', expired: 'تمدید' }[a.sub];
    html += `<section class="card" aria-label="حساب">${line('گواهی پایان دوره', a.passed >= A.TOTAL ? (S.cert.step === 'issued' ? 'مشاهده' : 'دریافت') : 'قفل', a.passed >= A.TOTAL ? 'data-page="cert"' : 'data-act="notyet"')}${line('اشتراک', sub, 'data-act="sub"')}</section>`;
    return `<div class="prof">${html}</div>`;
  }

  /* Charts: the same days under both; days without data are not drawn as zero. */
  const CW = 318, CH = 132, TOP = 12, BOT = 24;
  function days() { const from = Date.now() - S.days * 86400000; return (S.opt.few ? S.acc.history.slice(-1) : S.acc.history).filter((h) => h.t > from); }
  function chart(key, title, fmt) {
    const h = days();
    if (!h.length) return `<section class="card"><div class="card-head"><h2 class="card-title">${title}</h2></div><p class="line"><span>هنوز داده‌ای نیست</span></p></section>`;
    const v = h.map((d) => d[key]); let lo = Math.min(...v), hi = Math.max(...v); if (lo === hi) { lo = Math.max(0, lo - 1); hi += 1; }
    const x = (i) => (h.length < 2 ? CW / 2 : 5 + (i / (h.length - 1)) * (CW - 10)), y = (n) => { const k = (n - lo) / (hi - lo); return TOP + (key === 'rank' ? k : 1 - k) * (CH - TOP - BOT); };   // a better rank is a smaller number, and higher
    const pts = h.map((d, i) => `${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`), last = h.length - 1;
    return `<section class="card"><div class="card-head"><h2 class="card-title">${title}</h2><span class="chart-now" data-now="${key}"><small></small><b></b></span></div>
      <div class="chart" data-key="${key}"><svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="${title}، از ${fmt(v[0])} تا ${fmt(v[last])}">
        <path class="grid" d="M0 ${TOP}H${CW}M0 ${(TOP + CH - BOT) / 2}H${CW}M0 ${CH - BOT}H${CW}"/>
        ${h.length > 1 ? `<polyline class="ln" points="${pts.join(' ')}"/>` : ''}<path class="cross" d="" />
        <circle class="dot" r="5" cx="${x(last)}" cy="${y(v[last])}"/>
        ${h.length > 1 ? `<text x="0" y="${CH - 4}" text-anchor="start" direction="ltr">${A.faDate(h[0].t)}</text>` : ''}<text x="${h.length > 1 ? CW : CW / 2}" y="${CH - 4}" text-anchor="${h.length > 1 ? 'end' : 'middle'}" direction="ltr">${A.faDate(h[last].t)}</text></svg></div>
      <table class="sr-only"><caption>${title}</caption>${h.map((d) => `<tr><th>${A.faDate(d.t)}</th><td>${fmt(d[key])}</td></tr>`).join('')}</table></section>`;
  }
  const RANGE = [7, 30, 90];
  function stats() {
    return `<div class="switch is-3" role="radiogroup" aria-label="بازه زمانی" data-on="${RANGE.indexOf(S.days)}">${RANGE.map((d) => `<button type="button" role="radio" aria-selected="${d === S.days}" aria-checked="${d === S.days}" data-days="${d}">${fa(d)} روز</button>`).join('')}</div>
      <div class="part">${chart('rank', 'رتبه جهانی', num)}${chart('score', 'امتیاز جهانی', num)}</div>`;
  }
  // Read both charts at one day: i is its place in the range, the last one when nothing is touched
  function read(i) {
    const h = days(); if (!h.length) return;
    const on = i != null; i = Math.max(0, Math.min(h.length - 1, i ?? h.length - 1));
    el.body.querySelectorAll('.chart').forEach((c) => {
      const key = c.dataset.key, line = c.querySelector('polyline'), p = line ? line.points[i] : null, dot = c.querySelector('.dot');
      if (p) { dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); }
      c.querySelector('.cross').setAttribute('d', on && p ? `M${p.x} ${TOP}V${CH - BOT}` : '');
      const now = el.body.querySelector(`[data-now="${key}"]`); now.querySelector('small').textContent = on ? A.faDate(h[i].t) : ''; now.querySelector('b').textContent = num(h[i][key]);
    });
  }

  function medalsPage() {
    const m = S.acc.medals, all = m.gold + m.silver + m.bronze;
    if (!all) return `<div class="notice enter"><div class="notice-mark">${U.stateIcon('rank')}</div><h2 class="notice-title">هنوز مدالی نگرفتی</h2><p class="notice-text">سه نفر اول هر روز مدال می‌گیرن.</p><a class="btn btn-quiet notice-btn is-link" href="${esc(U.href('rank.html', { t: 'daily' }))}">رقابت امروز</a></div>`;
    const kinds = []; let g = m.gold, s = m.silver, b = m.bronze;
    for (let i = 0; kinds.length < Math.min(all, 30); i++) { const h = A.hash(i, all); if (h < 0.34 && g) { g--; kinds.push('gold'); } else if (h < 0.67 && s) { s--; kinds.push('silver'); } else if (b) { b--; kinds.push('bronze'); } else if (s) { s--; kinds.push('silver'); } else { g--; kinds.push('gold'); } }
    let back = 1;
    return `<div class="prof"><section class="card">${medals(m)}<p class="line" style="margin-top:var(--s-1)">پاداش امتیاز جهانی<b>${pct(m.bonus)}</b></p></section>
      ${part('t-won', 'تاریخچه', '', `<div class="card"><ul class="guide" role="list">${kinds.map((k, i) => { back += 2 + Math.floor(9 * A.hash(i, 3)); return `<li>${V.medal(k)}<span>${MEDAL[k]}<br><small>${A.faDate(Date.now() - back * 86400000, { day: 'numeric', month: 'long', year: 'numeric' })}</small></span><b class="rk-v">${num({ gold: 4870, silver: 4790, bronze: 4730 }[k] - 5 * Math.floor(12 * A.hash(i, 5)))}</b></li>`; }).join('')}</ul></div>`)}</div>`;
  }

  /* ---------- Character (spec 07) ---------- */
  // Editing the profile: the name people see and the character, kept together
  const dirty = () => S.char !== S.acc.char || S.name.trim() !== S.acc.name;
  function edit() {
    const a = S.acc, c = S.char;
    return `<div class="prof"><section class="verdict is-who is-look" aria-label="پیش‌نمایش">${V.figure({ char: c, tier: a.tier, rank: a.rank }, { size: 192 })}<div class="look">${V.portrait({ char: c, tier: a.tier, rank: a.rank })}<small>در رتبه‌بندی</small></div></section>
        <div class="cast" role="radiogroup" aria-label="کاراکترها">${V.CHARACTERS.map((x) => `<button type="button" role="radio" aria-checked="${x.id === c}" data-char="${x.id}">${V.portrait({ char: x.id, tier: a.tier, rank: null })}${x.name}<small>${x.id === a.char ? 'فعلی' : ''}</small></button>`).join('')}</div>
        <div class="field-in"><label for="nick">نام نمایشی</label><input id="nick" maxlength="20" autocomplete="nickname" value="${esc(S.name)}"></div>
      <section class="card">${line(a.rank ? `رتبه جهانی ${num(a.rank)}` : 'هنوز رتبه نداری', 'راهنمای جلوه', 'data-page="effect"')}</section></div>`;
  }
  function effectPage() {
    const a = S.acc, now = V.band(a.rank), bands = [['۱', 1], ['۲', 2], ['۳', 3], ['۴ تا ۱۰', 4], ['۱۱ تا ۱۰۰', 11], ['۱۰۱ تا ۱۰۰۰', 101], ['۱۰۰۱ به بعد', 1001]];
    return `<div class="part"><p class="lead">جلوه به رتبه جهانیت بستگی داره.</p>
      <section class="card"><ul class="guide is-effects" role="list">${bands.map(([l, r], i) => `<li${i === now ? ' aria-current="true"' : ''}>${V.figure({ char: a.char, tier: a.tier, rank: r }, { size: 64, still: i !== now })}<span>رتبه ${l}<br><small>${['نفر اول', 'نفر دوم', 'نفر سوم'][i] || (i === 6 ? 'بدون جلوه' : 'مشترک این بازه')}</small></span><small>${i === now ? 'جلوه فعلی' : ''}</small></li>`).join('')}</ul></section></div>`;
  }

  /* ---------- Certificate (V6, S9, S10) ---------- */
  function cert() {
    const c = S.cert;
    if (c.step === 'form') return `<form class="stack" id="cert-form"><p class="lead">این نام روی گواهی میاد.</p>
        <div class="field-in"><label for="real">نام و نام خانوادگی</label><input id="real" name="real" autocomplete="name" maxlength="60" value="${esc(c.name)}" aria-describedby="real-note"><p id="real-note">در پروفایل عمومی دیده نمی‌شه.</p></div>
        <button class="btn btn-primary" type="submit">دیدن پیش‌نمایش</button></form>`;
    const done = c.step === 'issued';
    return `<div class="stack"><article class="cert page"><div class="cert-in">${U.stateIcon('course')}<h2>گواهی پایان دوره Gramma</h2><p class="cert-name"><span>${esc(c.name)}</span></p>
        <p>در آزمون همه ${fa(A.TOTAL)} مرحله قبول شد.</p>
        <dl><dt>تاریخ پایان</dt><dd>${A.faDate(Date.now(), { day: 'numeric', month: 'long', year: 'numeric' })}</dd><dt>شناسه</dt><dd lang="en" dir="ltr">${done ? 'SAMPLE-0001' : DASH}</dd></dl></div></article>
      ${done ? '<button class="btn btn-primary" type="button" data-act="pdf">مشاهده PDF</button><button class="btn btn-quiet" type="button" data-act="share">اشتراک‌گذاری</button>'
        : '<p class="lead">کد QR نام، دوره، تعداد مرحله‌ها و تاریخ رو نشون می‌ده.</p><button class="btn btn-primary" type="button" data-act="issue">تأیید و صدور</button><button class="btn btn-text" type="button" data-act="edit">ویرایش</button>'}</div>`;
  }

  /* The sample accounts, on any phone: one row for each state of the app, and this browser's own progress. It stands where the
   * settings (page 10, not built yet) will be, and is not part of the app. */
  function demo() {
    const row = (p, about) => `<li><button class="rk is-who${p.id === S.acc.id ? ' is-me' : ''}" type="button" data-who="${p.id}"${p.id === S.acc.id ? ' aria-current="true"' : ''}>${V.portrait({ char: p.char, tier: p.tier, rank: p.rank })}<span class="rk-who"><span class="rk-name">${about}</span><span class="rk-tier">${esc(p.name)}</span></span><span class="rk-v">${U.of(fa(p.passed), fa(A.TOTAL))}</span></button></li>`;
    const dark = U.theme() === 'dark';
    return `<div class="part"><div class="switch is-page" role="tablist" aria-label="پوسته" data-on="${dark ? 1 : 0}">${[['light', 'روشن'], ['dark', 'تیره']].map(([id, l]) => `<button type="button" role="tab" data-theme-to="${id}" aria-selected="${(id === 'dark') === dark}">${l}</button>`).join('')}</div>
      <ol class="ranks" role="list">${Object.entries(A.SAMPLES).map(([id, s]) => row(A.account(id), s.about)).join('')}${row(A.account('me'), 'پیشرفت خودم')}</ol>
      <section class="card">${A.changed().length ? line('شروع دوباره نمونه‌ها', '', 'data-act="restore"') : ''}<a class="line" href="gallery.html">همه حالت‌ها کنار هم</a></section></div>`;
  }

  const PAGES = { home: ['پروفایل', home], stats: ['نمودارها', stats], medals: ['مدال‌ها', medalsPage], edit: ['ویرایش پروفایل', edit], effect: ['راهنمای جلوه', effectPage], cert: ['گواهی', cert], demo: ['حساب‌های آزمایشی', demo] };

  /* ---------- Rendering ---------- */
  function head() {
    const [title] = PAGES[S.page], back = S.page !== 'home' || S.who !== S.acc;
    return U.tabHead({ title, left: back ? U.headBtn('i-back', 'بازگشت', 'data-act="back"') : U.headBtn('i-gear', 'حساب‌های آزمایشی', 'data-page="demo"'), right: back ? '' : U.headBtn('i-pen', 'ویرایش پروفایل', 'data-page="edit"') });
  }
  const dock = () => (S.page === 'edit' ? `<div class="mybar pair"><button class="btn btn-primary" type="button" data-act="keep"${dirty() && S.name.trim() ? '' : ' disabled'}>ذخیره</button><button class="btn btn-quiet" type="button" data-act="cancel">انصراف</button></div>` : '');
  function render() {
    el.head.innerHTML = head(); el.body.innerHTML = PAGES[S.page][1](); el.dock.innerHTML = dock();
    el.body.classList.toggle('has-dock', !!el.dock.innerHTML);
    V.paint($('screen')); if (S.page === 'stats') read();
    U.bars(); syncPanel({ id: S.acc.id, code: S.code });
  }

  /* ---------- Going in and out ---------- */
  const reset = () => { S.char = S.acc.char; S.name = S.acc.name; };
  function show(page, push = true) {
    S.tops[S.page] = el.body.scrollTop;
    S.page = PAGES[page] ? page : 'home';
    if (page === 'edit' && push) reset();
    if (push && !U.EMBED) { const q = new URLSearchParams(location.search); ['v', 's'].forEach((k) => q.delete(k)); q.set('u', S.acc.id); q.set('page', page); history.pushState({ page, deep: (history.state?.deep || 0) + 1 }, '', `?${q}`); }
    render();
    el.body.scrollTop = push ? 0 : S.tops[page] || 0;
    if (push) el.body.focus({ preventScroll: true });
  }
  async function back() {
    if (S.page === 'edit' && dirty()) {     // S4: there is something unsaved
      const id = await U.sheet({ title: 'تغییرات ذخیره نشده‌ان', body: '<p class="sheet-text">اگه خارج بشی، از دست می‌رن.</p>', actions: [{ id: 'stay', label: 'ادامه ویرایش' }, { id: 'leave', label: 'خروج بدون ذخیره', kind: 'btn-quiet' }] });
      if (id !== 'leave') return;
      reset();
    }
    if (S.page !== 'home') { if (history.state?.deep) history.back(); else { S.code = null; show('home', false); if (!U.EMBED) history.replaceState(null, '', `?${new URLSearchParams({ u: S.acc.id, theme: U.theme() })}`); } return; }
    U.go('rank.html', { back: 1 });                          // a public profile: the same table, the same place
  }
  window.addEventListener('popstate', () => {
    if (S.page === 'edit' && dirty()) {                     // the browser's own back asks too: the step is put back first
      const q = new URLSearchParams(location.search); q.set('page', 'edit');
      history.pushState({ page: 'edit', deep: (history.state?.deep || 0) + 1 }, '', `?${q}`);
      if (U.sheetOpen()) U.closeSheet(null); else back();
      return;
    }
    U.closeSheet(null, true);
    show(new URLSearchParams(location.search).get('page') || 'home', false);
  });

  const ACT = {
    back, again: () => { S.opt.broken = 0; render(); }, restore: () => { A.restore(); S.acc = S.who = A.account(S.acc.id); reset(); render(); U.toast('نمونه‌ها مثل اول شدن.'); }, sub: () => U.toast('در اپ: صفحه اشتراک باز می‌شه.'),
    notyet: () => U.toast(`${fa(S.acc.total - S.acc.passed)} مرحله تا گواهی مونده.`),
    cancel: () => { reset(); back(); },
    keep: (b) => { b.setAttribute('aria-busy', 'true'); b.textContent = 'در حال ذخیره'; el.dock.querySelector('[data-act="cancel"]').disabled = true; setTimeout(() => { if (S.char !== S.acc.char) S.acc.keep('char', S.char); if (S.name.trim() !== S.acc.name) S.acc.keep('name', S.name.trim()); reset(); back(); U.toast('تغییرات ذخیره شد.'); }, 700); },
    issue: () => { S.cert.step = 'issued'; render(); el.body.scrollTop = 0; U.toast('گواهیت صادر شد.'); }, edit: () => { S.cert.step = 'form'; render(); $('real').focus(); },
    pdf: () => U.toast('در اپ: فایل PDF گواهی باز می‌شه.'), share: () => U.toast('در اپ: پنجره اشتراک‌گذاری باز می‌شه.')
  };
  // Typing a name only wakes the save button: the page is not drawn again under the keyboard
  el.body.addEventListener('input', (e) => { if (e.target.id === 'nick') { S.name = e.target.value; el.dock.querySelector('[data-act="keep"]').disabled = !dirty() || !S.name.trim(); } });
  $('screen').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]'), page = e.target.closest('[data-page]'), char = e.target.closest('button[data-char]'), d = e.target.closest('[data-days]'), to = e.target.closest('[data-who]'), look = e.target.closest('[data-theme-to]');
    if (to) { U.remember(to.dataset.who); visit({ u: to.dataset.who }); }
    else if (look) { U.setTheme(look.dataset.themeTo); const top = el.body.scrollTop; render(); el.body.scrollTop = top; el.body.querySelector(`[data-theme-to="${look.dataset.themeTo}"]`).focus({ preventScroll: true }); }
    else if (act) ACT[act.dataset.act]?.(act);
    else if (page) show(page.dataset.page);
    else if (char) { S.char = Number(char.dataset.char); const top = el.body.scrollTop; render(); el.body.scrollTop = top; el.body.querySelector(`button[data-char="${S.char}"]`).focus({ preventScroll: true }); }
    else if (d) { S.days = Number(d.dataset.days); render(); el.body.querySelector(`[data-days="${S.days}"]`).focus({ preventScroll: true }); }
  });
  el.body.addEventListener('submit', (e) => {
    e.preventDefault(); const v = $('real').value.trim().replace(/\s+/g, ' ');
    if (v.split(' ').length < 2) { const n = $('real-note'); n.textContent = 'نام و نام خانوادگی رو کامل بنویس.'; n.className = 'is-bad'; $('real').setAttribute('aria-invalid', 'true'); $('real').focus(); return; }
    S.cert = { name: v, step: 'check' }; render(); el.body.scrollTop = 0; el.body.focus({ preventScroll: true });
  });
  const at = (e) => { const c = e.target.closest?.('.chart'); if (!c) return; const r = c.querySelector('svg').getBoundingClientRect(); read(Math.round(((e.clientX - r.left) / r.width) * (days().length - 1))); };
  el.body.addEventListener('pointermove', at); el.body.addEventListener('pointerdown', at);
  el.body.addEventListener('pointerover', (e) => { if (S.page === 'stats' && !e.target.closest('.chart')) read(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !U.sheetOpen() && (S.page !== 'home' || S.who !== S.acc)) back(); });

  function open({ u, user, page, patch, name, issued, climb, ...opt }) {
    S.acc = A.account(u, patch); S.who = user ? A.person(user, S.acc) : S.acc; S.opt = opt; reset();
    S.page = PAGES[page] && !user ? page : 'home';
    if (S.page === 'cert' && S.acc.passed < A.TOTAL) S.page = 'home';
    if (name) S.cert = { name, step: issued ? 'issued' : 'check' };
    el.tabs.innerHTML = U.tabbar(user ? 'rank' : 'profile');
    render();
    if (opt.to) { const n = el.body.querySelector(opt.to).closest('.part'); el.body.scrollTop = n.offsetTop - U.view(el.body).inset.top - 54; }
    if (climb) setTimeout(() => { S.acc.rank = 100; S.acc.score = 101200; const top = el.body.scrollTop; render(); el.body.scrollTop = top; U.toast('رتبه جهانیت ۱۰۰ شد و جلوه تازه گرفتی.'); }, 2200);   // S4
  }

  /* ---------- Review panel ---------- */
  const syncPanel = A.panel({
    title: 'پیش‌نمایش پروفایل',
    note: 'این پنل در اپ نیست. «خودم» از آزمون‌های واقعی همین مرورگر حساب می‌شه؛ بقیه نمونه‌ن. کاراکترها پیشنهاد این نمونه‌ن.',
    routes: [['V1', 'پروفایل من'], ['V2', 'پروفایل عمومی'], ['V4', 'نمودارها'], ['V5', 'مدال‌ها'], ['V6', 'گواهی'], ['C1', 'ویرایش'], ['C3', 'راهنمای جلوه'], ['C4', 'حساب‌های آزمایشی']],
    states: [['S1', 'تازه‌وارد'], ['S2', 'بدون قبولی'], ['S3', 'بدون مدال'], ['S4', 'تغییر رتبه'], ['S6', 'اشتراک تمام‌شده'], ['S7', 'داده کم'], ['S8', 'پایان دوره'], ['S9', 'تأیید نام'], ['S10', 'صادر شده'], ['S11', 'مراحل جدید'], ['S12', 'خطای یک بخش']],
    pick: (code) => { if (code) visit({ [code[0] === 'V' ? 'v' : 's']: code }); else render(); },
    who: (id) => visit({ u: id })
  });
  function visit(q) { location.replace(`profile.html?${new URLSearchParams({ ...q, theme: U.theme() })}`); }

  U.boot();
  const p = Object.fromEntries(U.params), code = p.v || p.s;
  S.code = SAMPLE[code] ? code : null;
  const start = SAMPLE[code] ? { ...SAMPLE[code] } : { u: p.u, user: p.user, page: p.page };
  if (SAMPLE[code]) U.params.set('u', start.u);
  open(start);
})();
