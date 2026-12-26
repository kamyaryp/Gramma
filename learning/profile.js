/*
 * Gramma — the Profile tab (spec 1-MD/Gramma-06-Profile.pdf) and choosing a character (Gramma-07-Avatar.pdf).
 *
 * One page, several views: your own profile, somebody's public one (?user=…, from the ranking), and the pages under
 * your own: map, stats, medals, cert, avatar, tier, effect. Going into one of them is a step in the browser's
 * history, so back always returns to the same place.
 *
 * URL: profile.html?u=<sample account>  user=<rival>  page=<view>  v=V1..V6  s=S1..S12, C1..C3  theme  embed=1
 */
(function () {
  'use strict';

  const A = window.GrammaApp, V = window.GrammaAvatar, U = window.GrammaShell;
  const { $, fa, num, esc, pct } = U;
  const el = { head: $('head'), body: $('body'), dock: $('dock'), tabs: $('tabs') };
  const icon = (id, size = 24) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const DASH = '–', MEDAL = { gold: 'طلا', silver: 'نقره', bronze: 'برنز' };
  const hours = (min) => (min == null ? DASH : min >= 60 ? `${fa(Math.round(min / 60))} ساعت` : `${fa(min)} دقیقه`);

  const SAMPLE = {
    V1: { u: 'raha' }, V2: { u: 'raha', user: 'p5' }, V3: { u: 'raha', page: 'map' }, V4: { u: 'raha', page: 'stats' }, V5: { u: 'raha', page: 'medals' }, V6: { u: 'done', page: 'cert' },
    S1: { u: 'fresh' }, S2: { u: 'fresh', patch: { streak: [2, 2], stats: { acc: 50, sec: 19, first: 0, min: 34 }, failed: true } }, S3: { u: 'free' }, S4: { u: 'raha', patch: { rank: 101, score: 99600 }, climb: 1 },
    S5: { u: 'raha', page: 'map', pick: 96 }, S6: { u: 'expired' }, S7: { u: 'free', page: 'stats', few: 1 }, S8: { u: 'done' }, S9: { u: 'done', page: 'cert', name: 'ترانه رستگار' }, S10: { u: 'done', page: 'cert', name: 'ترانه رستگار', issued: 1 },
    S11: { u: 'done', patch: { total: 1240 } }, S12: { u: 'raha', broken: 1, to: '#t-stat' },
    C1: { u: 'raha', page: 'avatar' }, C2: { u: 'raha', page: 'tier' }, C3: { u: 'raha', page: 'effect' }
  };
  const S = { acc: null, who: null, page: 'home', code: null, opt: {}, pick: null, cols: 20, days: 30, char: null, cert: { name: '', step: 'form' }, tops: {} };
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  /* ---------- Shared pieces ---------- */
  const who = (p, title, text, more = '', cls = 'is-who') => `<section class="verdict ${cls}" aria-label="هویت">${V.figure({ char: p.char, tier: p.tier, rank: p.rank }, { size: 192 })}<h2 class="verdict-title">${title}</h2>${text ? `<p class="verdict-text">${text}</p>` : ''}${more}</section>`;
  const level = (p) => `سطح ${U.of(fa(p.tier), '۳۰')}`;
  const chip = (label, attr) => `<button class="chip-btn on-paper" type="button" ${attr}>${label}</button>`;
  // A part of the page: its title on the paper with one way further, its card under it, like the answers under the results
  const part = (id, title, more, card) => `<section class="part" aria-labelledby="${id}"><div class="part-head"><h2 class="part-title" id="${id}">${title}</h2>${more}</div>${card}</section>`;
  const figures = (s) => `<div class="tiles">${tile('دقت', s ? pct(s.acc) : DASH)}${tile('میانگین هر سؤال', s ? `${fa(s.sec)} ثانیه` : DASH)}${tile('قبولی در تلاش اول', s ? pct(s.first) : DASH)}${tile('زمان یادگیری', s ? hours(s.min) : DASH)}</div>`;
  const tile = (label, value, tag = 'div', attr = '') => `<${tag} class="tile" ${attr}><small>${label}</small><b>${value}</b></${tag}>`;
  const line = (label, value, attr) => `<button class="line" type="button" ${attr}>${label}<span>${value}</span></button>`;
  function medals(m, tag = 'div') {
    return `<div class="tiles is-3">${['gold', 'silver', 'bronze'].map((k) =>
      `<${tag} class="tile has-medal" ${tag === 'button' ? 'type="button" data-page="medals"' : ''}>${V.medal(k)}<span><small>${MEDAL[k]}</small><b>${fa(m[k])}</b></span></${tag}>`).join('')}</div>`;
  }
  const span = (tier) => [(tier - 1) * A.PER_TIER + 1, tier * A.PER_TIER];

  /* ---------- The map: a canvas, one pixel per stage, from the right ---------- */
  const quality = (r) => (r >= 900 ? 4 : r >= 800 ? 3 : r >= 700 ? 2 : 1);
  function drawMap(box, cols) {
    const { acc } = S, cv = box.querySelector('canvas'), rows = Math.ceil(acc.total / cols), wide = box.clientWidth, dpr = 2;
    if (!wide) return;
    const cell = wide / cols, gap = cols >= 40 ? 1 : 2, ctx = cv.getContext('2d');
    cv.width = wide * dpr; cv.height = cell * rows * dpr; cv.style.height = `${cell * rows}px`;
    const tone = [1, 2, 3, 4].map((q) => css(`--q${q}`)), off = css(box.dataset.off || '--line');
    for (let n = 1; n <= acc.total; n++) {
      const c = (n - 1) % cols, r = Math.floor((n - 1) / cols);
      ctx.fillStyle = n <= acc.passed ? tone[quality(acc.record(n)) - 1] : off;
      ctx.fillRect((wide - (c + 1) * cell + gap / 2) * dpr, (r * cell + gap / 2) * dpr, (cell - gap) * dpr, (cell - gap) * dpr);
    }
    const at = (node, n) => { if (!node) return; const c = (n - 1) % cols, r = Math.floor((n - 1) / cols); Object.assign(node.style, { left: `${wide - (c + 1) * cell + gap / 2}px`, top: `${r * cell + gap / 2}px`, width: `${cell - gap}px`, height: `${cell - gap}px` }); };
    at(box.querySelector('i'), acc.current); at(box.querySelector('u'), S.pick);
  }
  const drawMaps = () => el.body.querySelectorAll('.map').forEach((m) => drawMap(m, Number(m.dataset.cols)));

  /* ---------- Views ---------- */
  const fail = (what) => `<p class="strip"><span>${what} بارگذاری نشد</span><button class="chip-btn" type="button" data-act="again">تلاش دوباره</button></p>`;
  function home() {
    const p = S.who, own = p === S.acc, a = S.acc;
    const share = Math.floor((1000 * a.passed) / a.total) / 10;
    let html = who(p, esc(p.name), `<bdi lang="en" dir="ltr">@${esc(p.handle)}</bdi>`, `<div class="chips">${own ? chip(level(p), 'data-page="tier"') + chip('تغییر کاراکتر', 'data-page="avatar"') : `<span class="chip-btn on-paper">${level(p)}</span>`}</div>`)
      + `<section class="score" aria-labelledby="t-score">
        <div class="score-head"><h2 class="score-title" id="t-score">امتیاز جهانی</h2>${own && p.score ? '<button class="score-more" type="button" data-page="stats">نمودارها</button>' : ''}</div>
        <p class="score-num"><b>${p.score ? num(p.score) : DASH}</b></p>
        <div class="tiles">${own ? tile('رتبه جهانی', p.rank ? num(p.rank) : DASH, 'a', `href="${esc(U.href('rank.html', { me: 1 }))}"`) : tile('رتبه جهانی', num(p.rank))}${tile('پاداش مدال‌ها', p.medals.bonus ? pct(p.medals.bonus) : DASH)}</div>${medals(p.medals, own ? 'button' : 'div')}</section>`;
    if (!own) return `<div class="prof">${html}${p.passed >= A.TOTAL ? '<section class="card"><p class="line">گواهی پایان دوره<span>صادر شده</span></p></section>' : ''}</div>`;
    if (!a.passed) html += `<a class="btn btn-primary is-link" href="${esc(U.href('path.html', {}))}">${a.failed || a.streak[0] ? 'ادامه یادگیری' : 'شروع یادگیری'}</a>`;
    html += part('t-map', `${U.of(fa(a.passed), fa(a.total))} مرحله`, chip('نقشه بزرگ', 'data-page="map"'), `<div class="card"><button class="map-pad" type="button" data-page="map" aria-label="نقشه مسیر، ${pct(share)}"><span class="map" data-cols="40" data-off="--line"><canvas></canvas>${a.current ? '<i></i>' : ''}</span></button></div>`);
    html += part('t-streak', 'استریک', '', streak(a));
    html += part('t-stat', 'عملکرد', '', `<div class="card">${S.opt.broken ? fail('آمار') : figures(a.stats)}</div>`);
    const sub = { active: `تا ${A.faDate(Date.now() + 74 * 86400000)}`, none: 'رایگان', expired: 'تمدید' }[a.sub];
    html += `<section class="card" aria-label="حساب">${line('گواهی پایان دوره', a.passed >= A.TOTAL ? (S.cert.step === 'issued' ? 'مشاهده' : 'دریافت') : 'قفل', a.passed >= A.TOTAL ? 'data-page="cert"' : 'data-act="notyet"')}${line('اشتراک', sub, 'data-act="sub"')}</section>`;
    return `<div class="prof">${html}</div>`;
  }

  /* The streak: how many days, how far that is from the record, and the last seven days, today last: a window
   * each onto one fire that grows as the days add up. */
  const FULL = 14;                                           // two weeks in a row: every window is full
  function streak(a) {
    const [run, best] = a.streak, none = !best && !run;
    const heat = (back) => { let n = 0; while (n < FULL && a.active(back + n)) n++; return n && 0.28 + 0.6 * (n / Math.min(FULL, Math.max(run, 7))) ** 1.6; };   // by how long the streak was that day
    const edge = (x, y) => (x && y ? (x + y) / 2 : x);       // the fire runs on into a neighbour that burns too
    const week = Array.from({ length: 7 }, (_, i) => 6 - i).map((back) => {
      const t = Date.now() - back * 86400000, on = a.active(back);
      return `<li class="${on ? 'is-on' : ''}${back ? '' : ' is-today'}"><i>${on ? V.ember([edge(heat(back), back && heat(back - 1)), heat(back), edge(heat(back), heat(back + 1))], back) : ''}</i><small aria-hidden="true">${A.faDate(t, { weekday: 'narrow' })}</small><span class="sr-only">${back ? A.faDate(t, { weekday: 'long' }) : 'امروز'}، ${on ? 'تمرین کردی' : 'بدون تمرین'}</span></li>`;
    }).join('');
    return `<div class="card streak"><div class="streak-now">
        <p class="streak-top"><b>${none ? DASH : fa(run)}<small>${none ? '' : 'روز'}</small></b>${best ? `<span>رکورد ${fa(best)}</span>` : ''}</p>
        <span class="streak-bar" aria-hidden="true"><i style="inline-size:${best ? Math.round((100 * run) / best) : 0}%"></i></span></div>
      <ol class="week" role="list">${week}</ol></div>`;
  }

  function map() {
    const a = S.acc;
    const zoom = (n, label, id, off) => U.headBtn(id, label, `data-act="zoom" data-n="${n}"`, off);
    return `<div class="part"><div class="part-head map-head"><h2 class="part-title">${U.of(fa(a.passed), fa(a.total))} مرحله</h2><div class="zoom">${zoom(1, 'بزرگ‌تر', 'i-plus', S.cols <= 10)}${zoom(-1, 'کوچک‌تر', 'i-minus', S.cols >= 40)}</div></div>
      <section class="card"><ul class="map-key" aria-label="رنگ هر مرحله، کیفیت رکورد">${[['زیر ۷۰۰', 1], ['تا ۸۰۰', 2], ['تا ۹۰۰', 3], ['۹۰۰ به بالا', 4]].map(([l, q]) => `<li><i style="background:var(--q${q})"></i>${l}</li>`).join('')}<li><i style="background:var(--line)"></i>قفل</li></ul>
      <div class="map-pad"><span class="map is-big" data-cols="${S.cols}" data-off="--line"><canvas role="img" aria-label="نقشه ${fa(a.total)} مرحله، ${fa(a.passed)} تا گذشته"></canvas>${a.current ? '<i></i>' : ''}<u></u></span></div></section></div>`;
  }
  function pickBar() {
    if (S.page !== 'map') return '';
    const a = S.acc, n = S.pick, s = A.stage(n), go = (label, attr) => `<button class="btn btn-primary" type="button" ${attr}>${label}</button>`;
    let note, action = '';
    if (n <= a.passed) { note = `قبول شدی، رکورد ${fa(a.record(n))}`; action = a.locked(n) ? go('تمدید اشتراک', 'data-act="sub"') : go('مرور مرحله', `data-act="stage" data-n="${n}"`); }
    else if (n === a.current) { note = 'مرحله فعلی'; action = a.locked(n) ? go(a.sub === 'expired' ? 'تمدید اشتراک' : 'مشاهده اشتراک‌ها', 'data-act="sub"') : go('ادامه یادگیری', `data-act="stage" data-n="${n}"`); }
    else note = 'قفل است';
    const named = n <= (a.current || a.total);
    return `<div class="pick" role="group" aria-label="مرحله انتخاب‌شده"><div class="pick-top">
        <button class="icon-btn" type="button" data-act="step" data-n="-1" aria-label="مرحله قبل"${n <= 1 ? ' disabled' : ''}>${icon('i-back')}</button>
        <div><p class="stg-fa">مرحله ${fa(n)}، ${note}</p>${named ? `<p class="stg-note" lang="en" dir="ltr">${esc(s.title)}</p>` : ''}</div>
        <button class="icon-btn" type="button" data-act="step" data-n="1" aria-label="مرحله بعد"${n >= a.total ? ' disabled' : ''}>${icon('i-back')}</button></div>${action}</div>`;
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
      <div class="part">${chart('rank', 'رتبه جهانی', num)}${chart('score', 'امتیاز جهانی', num)}<section class="card">${figures(S.acc.stats)}</section></div>`;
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
  function avatar() {
    const a = S.acc, c = S.char;
    const name = V.CHARACTERS.find((x) => x.id === c).name, look = `<div class="look">${V.portrait({ char: c, tier: a.tier, rank: a.rank })}<small>در رتبه‌بندی</small></div>`;
    return `<div class="prof">${who({ ...a, char: c }, name, '', look, 'is-who is-look')}
        <div class="cast" role="radiogroup" aria-label="کاراکترها">${V.CHARACTERS.map((x) => `<button type="button" role="radio" aria-checked="${x.id === c}" data-char="${x.id}">${V.portrait({ char: x.id, tier: a.tier, rank: null })}${x.name}<small>${x.id === a.char ? 'فعلی' : ''}</small></button>`).join('')}</div>
      <section class="card">${line(`سطح ${U.of(fa(a.tier), '۳۰')}`, 'راهنما', 'data-page="tier"')}${line(a.rank ? `رتبه جهانی ${num(a.rank)}` : 'هنوز رتبه نداری', 'راهنما', 'data-page="effect"')}</section></div>`;
  }
  function tier() {
    const a = S.acc, [, to] = span(a.tier), from5 = Math.max(1, Math.min(26, a.tier - 1));
    return `<div class="part"><p class="lead">هر ۴۰ مرحله، ظاهر کاراکترت عوض می‌شه.</p>
      <section class="card"><ul class="guide" role="list">${Array.from({ length: 5 }, (_, i) => from5 + i).map((t) => { const [f, l] = span(t); return `<li${t === a.tier ? ' aria-current="true"' : ''}>${V.figure({ char: a.char, tier: t, rank: null }, { size: 64, still: true })}<span>سطح ${fa(t)}<br><small>مرحله ${fa(f)} تا ${fa(l)}</small></span><small>${t === a.tier ? 'سطح فعلی' : t < a.tier ? 'گذروندی' : ''}</small></li>`; }).join('')}</ul></section>
      <p class="path-more">${a.tier < 30 ? `سطح ${fa(a.tier + 1)} بعد از مرحله ${fa(to)}` : 'بالاترین سطح رو داری.'}</p></div>`;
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

  const PAGES = { home: ['پروفایل', home], map: ['نقشه مسیر', map], stats: ['آمار', stats], medals: ['مدال‌ها', medalsPage], avatar: ['انتخاب کاراکتر', avatar], tier: ['راهنمای سطح', tier], effect: ['راهنمای جلوه', effectPage], cert: ['گواهی', cert] };

  /* ---------- Rendering ---------- */
  function head() {
    const [title] = PAGES[S.page], back = S.page !== 'home' || S.who !== S.acc;
    return U.tabHead({ title, left: back ? U.headBtn('i-back', 'بازگشت', 'data-act="back"') : U.headBtn('i-gear', 'تنظیمات', 'data-act="settings"'), right: back ? '' : U.headBtn('i-pen', 'ویرایش نام', 'data-act="rename"') });
  }
  function dock() {
    if (S.page === 'avatar') return `<div class="mybar pair"><button class="btn btn-primary" type="button" data-act="keep"${S.char === S.acc.char ? ' disabled' : ''}>ذخیره تغییرات</button><button class="btn btn-quiet" type="button" data-act="cancel">انصراف</button></div>`;
    return pickBar();
  }
  function render() {
    el.head.innerHTML = head(); el.body.innerHTML = PAGES[S.page][1](); el.dock.innerHTML = dock();
    el.body.classList.toggle('has-dock', !!el.dock.innerHTML);
    V.paint($('screen')); drawMaps(); if (S.page === 'stats') read();
    U.bars(); syncPanel({ id: S.acc.id, code: S.code });
  }
  const place = (m, n) => {                                  // the row's middle in the list, and what the pinned head and the dock leave in sight
    const cell = m.clientWidth / S.cols, v = U.view(el.body);
    return { y: (m.getBoundingClientRect().top - v.top) / v.k + el.body.scrollTop + (Math.floor((n - 1) / S.cols) + 0.5) * cell, top: el.body.querySelector('.map-head').offsetHeight, room: v.height - el.dock.offsetHeight };
  };
  function toCell(n) {                                       // the map opens on the current stage
    const m = el.body.querySelector('.map.is-big'); if (!m) return;
    const { y, top, room } = place(m, n);
    el.body.scrollTop = Math.max(0, y - top - (room - top) / 2);
  }

  /* ---------- Going in and out ---------- */
  function show(page, push = true) {
    S.tops[S.page] = el.body.scrollTop;
    S.page = PAGES[page] ? page : 'home';
    if (page === 'map') S.pick = S.pick || S.acc.current || S.acc.total;
    if (page === 'avatar' && push) S.char = S.acc.char;
    if (push && !U.EMBED) { const q = new URLSearchParams(location.search); ['v', 's'].forEach((k) => q.delete(k)); if (S.acc.id !== 'me') q.set('u', S.acc.id); q.set('page', page); history.pushState({ page, deep: (history.state?.deep || 0) + 1 }, '', `?${q}`); }
    render();
    if (page === 'map') toCell(S.pick); else el.body.scrollTop = push ? 0 : S.tops[page] || 0;
    if (push) el.body.focus({ preventScroll: true });
  }
  async function back() {
    if (S.page === 'avatar' && S.char !== S.acc.char) {     // S4: there is something unsaved
      const id = await U.sheet({ title: 'تغییرات ذخیره نشده‌ان', body: '<p class="sheet-text">کاراکتر تازه‌ات هنوز ذخیره نشده.</p>', actions: [{ id: 'stay', label: 'ادامه انتخاب' }, { id: 'leave', label: 'خروج بدون ذخیره', kind: 'btn-quiet' }] });
      if (id !== 'leave') return;
      S.char = S.acc.char;
    }
    if (S.page !== 'home') { if (history.state?.deep) history.back(); else { S.code = null; show('home', false); if (!U.EMBED) history.replaceState(null, '', `?${new URLSearchParams({ ...(S.acc.id === 'me' ? {} : { u: S.acc.id }), theme: U.theme() })}`); } return; }
    U.go('rank.html', { back: 1 });                          // a public profile: the same table, the same place
  }
  window.addEventListener('popstate', () => show(new URLSearchParams(location.search).get('page') || 'home', false));

  const ACT = {
    back, again: () => { S.opt.broken = 0; render(); }, settings: () => U.toast('در اپ: تنظیمات باز می‌شه.'), sub: () => U.toast('در اپ: صفحه اشتراک باز می‌شه.'),
    notyet: () => U.toast(`${fa(S.acc.total - S.acc.passed)} مرحله تا گواهی مونده.`),
    rename: () => {
      U.sheet({ title: 'نام نمایشی', body: `<div class="field-in"><label for="nick">این نام در رتبه‌بندی دیده می‌شه.</label><input id="nick" maxlength="20" autocomplete="nickname" value="${esc(S.acc.name)}"></div>`, actions: [{ id: 'keep', label: 'ذخیره' }, { id: 'no', label: 'انصراف', kind: 'btn-text' }] })
        .then((id) => { const v = $('nick')?.value.trim(); if (id === 'keep' && ACT.saving && v && v !== S.acc.name) { S.acc.keep('name', v); render(); U.toast('نامت عوض شد.'); } ACT.saving = false; });
      $('nick').focus({ preventScroll: true });
    },
    stage: (b) => U.go('path.html', { at: b.dataset.n }),
    step: (b) => { S.pick = Math.max(1, Math.min(S.acc.total, S.pick + Number(b.dataset.n))); picked(b.dataset.n); },
    zoom: (b) => { const k = [40, 20, 10], i = k.indexOf(S.cols) + Number(b.dataset.n); S.cols = k[Math.max(0, Math.min(2, i))]; render(); toCell(S.pick); (el.body.querySelector(`[data-act="zoom"][data-n="${b.dataset.n}"]:not(:disabled)`) || el.body.querySelector('[data-act="zoom"]:not(:disabled)')).focus({ preventScroll: true }); },   // at the last step focus moves to the other button
    cancel: () => { S.char = S.acc.char; back(); },
    keep: (b) => { b.setAttribute('aria-busy', 'true'); b.textContent = 'در حال ذخیره'; el.dock.querySelector('[data-act="cancel"]').disabled = true; setTimeout(() => { S.acc.keep('char', S.char); back(); U.toast('کاراکترت عوض شد.'); }, 700); },
    issue: () => { S.cert.step = 'issued'; render(); el.body.scrollTop = 0; U.toast('گواهیت صادر شد.'); }, edit: () => { S.cert.step = 'form'; render(); $('real').focus(); },
    pdf: () => U.toast('در اپ: فایل PDF گواهی باز می‌شه.'), share: () => U.toast('در اپ: پنجره اشتراک‌گذاری باز می‌شه.')
  };
  $('sheet').addEventListener('click', (e) => { if (e.target.closest('[data-sheet="keep"]')) ACT.saving = true; }, true);   // closing the sheet any other way keeps the old name
  function picked(focus) {
    drawMaps(); el.dock.innerHTML = dock();
    const { y, top, room } = place(el.body.querySelector('.map.is-big'), S.pick);
    if (y < el.body.scrollTop + top + 20 || y > el.body.scrollTop + room - 40) toCell(S.pick);
    if (focus) (el.dock.querySelector(`[data-act="step"][data-n="${focus}"]:not(:disabled)`) || el.dock.querySelector('button')).focus({ preventScroll: true });
    U.announce(el.dock.querySelector('.stg-fa').textContent);
  }
  $('screen').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]'), page = e.target.closest('[data-page]'), char = e.target.closest('[data-char]'), d = e.target.closest('[data-days]'), big = e.target.closest('.map.is-big');
    if (act) ACT[act.dataset.act]?.(act);
    else if (page) show(page.dataset.page);
    else if (char) { S.char = Number(char.dataset.char); const top = el.body.scrollTop; render(); el.body.scrollTop = top; el.body.querySelector(`[data-char="${S.char}"]`).focus({ preventScroll: true }); }
    else if (d) { S.days = Number(d.dataset.days); render(); el.body.querySelector(`[data-days="${S.days}"]`).focus({ preventScroll: true }); }
    else if (big) {
      const r = big.getBoundingClientRect(), k = r.width / big.clientWidth, cell = (big.clientWidth / S.cols) * k;
      const n = Math.floor((e.clientY - r.top) / cell) * S.cols + Math.floor((r.right - e.clientX) / cell) + 1;
      if (n >= 1 && n <= S.acc.total) { S.pick = n; picked(); }
    }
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

  function open({ u, user, page, patch, pick, name, issued, climb, ...opt }) {
    S.acc = A.account(u, patch); S.who = user ? A.person(user, S.acc) : S.acc; S.opt = opt; S.char = S.acc.char;
    S.pick = pick || null; S.page = PAGES[page] && !user ? page : 'home';
    if (S.page === 'cert' && S.acc.passed < A.TOTAL) S.page = 'home';
    if (S.page === 'map') S.pick = S.pick || S.acc.current || S.acc.total;
    if (name) S.cert = { name, step: issued ? 'issued' : 'check' };
    el.tabs.innerHTML = U.tabbar(user ? 'rank' : 'profile');
    render();
    if (S.page === 'map') toCell(S.pick);
    if (opt.to) { const n = el.body.querySelector(opt.to).closest('.part'); el.body.scrollTop = n.offsetTop - U.view(el.body).inset.top - 54; }
    if (climb) setTimeout(() => { S.acc.rank = 100; S.acc.score = 101200; const top = el.body.scrollTop; render(); el.body.scrollTop = top; U.toast('رتبه جهانیت ۱۰۰ شد و جلوه تازه گرفتی.'); }, 2200);   // S4
  }

  /* ---------- Review panel ---------- */
  const syncPanel = A.panel({
    title: 'پیش‌نمایش پروفایل',
    note: 'این پنل در اپ نیست. «خودم» از آزمون‌های واقعی همین مرورگر حساب می‌شه؛ بقیه نمونه‌ن. کاراکترها پیشنهاد این نمونه‌ن.',
    routes: [['V1', 'پروفایل من'], ['V2', 'پروفایل عمومی'], ['V3', 'نقشه بزرگ'], ['V4', 'جزئیات آمار'], ['V5', 'مدال‌ها'], ['V6', 'گواهی'], ['C1', 'انتخاب کاراکتر'], ['C2', 'راهنمای سطح'], ['C3', 'راهنمای جلوه']],
    states: [['S1', 'تازه‌وارد'], ['S2', 'بدون قبولی'], ['S3', 'بدون مدال'], ['S4', 'تغییر رتبه'], ['S5', 'پیکسل انتخاب‌شده'], ['S6', 'اشتراک تمام‌شده'], ['S7', 'داده کم'], ['S8', 'پایان دوره'], ['S9', 'تأیید نام'], ['S10', 'صادر شده'], ['S11', 'مراحل جدید'], ['S12', 'خطای یک بخش']],
    pick: (code) => { if (code) visit({ [code[0] === 'V' ? 'v' : 's']: code }); else render(); },
    who: (id) => visit(id === 'me' ? {} : { u: id })
  });
  function visit(q) { location.replace(`profile.html?${new URLSearchParams({ ...q, theme: U.theme() })}`); }

  U.boot();
  const p = Object.fromEntries(U.params), code = p.v || p.s;
  S.code = SAMPLE[code] ? code : null;
  const start = SAMPLE[code] ? { ...SAMPLE[code] } : { u: p.u, user: p.user, page: p.page };
  if (SAMPLE[code]) U.params.set('u', start.u);
  open(start);
  window.addEventListener('resize', drawMaps);
})();
