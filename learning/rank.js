/*
 * Gramma — the Leaderboard tab (spec 1-MD/Gramma-05-Leaderboard.pdf).
 *
 * Two tables under one switch: global (the best score of every stage, with the medal bonus) and daily (today's best
 * five stages, out of 5,000, from midnight to midnight in Tehran). Your own row is marked, and stays pinned above
 * the menu while it is out of sight. A row opens that person's public profile; coming back finds the same place.
 *
 * URL: rank.html?u=<sample account>  t=global|daily  me=1 open around your own row  v=V1..V5  s=S1..S12  theme  embed=1
 */
(function () {
  'use strict';

  const A = window.GrammaApp, V = window.GrammaAvatar, U = window.GrammaShell;
  const { $, fa, num, esc } = U;
  const el = { head: $('head'), body: $('body'), dock: $('dock'), tabs: $('tabs') };
  const icon = (id, size = 24) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const KEEP = 'gramma:rank';                               // the table and the place to come back to, for this visit

  const SAMPLE = {
    V1: { u: 'raha' }, V2: { u: 'raha', t: 'daily' }, V3: { u: 'raha', me: 1 }, V4: { u: 'raha', t: 'daily', sheet: 1 }, V5: { u: 'raha', near: 40 },
    S1: { u: 'fresh' }, S2: { u: 'free', t: 'daily' }, S3: { u: 'raha', t: 'daily', patch: { today: [[12, 900], [13, 880], [14, 850]] } }, S4: { u: 'raha', t: 'daily', me: 1, sheet: 1 },
    S5: { u: 'done' }, S6: { u: 'raha', me: 1, live: 1 }, S7: { u: 'raha', t: 'daily', me: 1 }, S8: { u: 'raha', t: 'daily', closing: 1 }, S9: { u: 'raha', medal: 1 },
    S10: { u: 'fresh', t: 'daily', empty: 1 }, S11: { u: 'raha', phase: 'loading' }, S12: { u: 'raha', offline: 1 }
  };
  const S = { acc: null, kind: 'global', rows: [], phase: 'loading', code: null, opt: {} };
  const mine = () => (S.kind === 'daily' ? S.acc.todayRank : S.acc.rank);

  /* ---------- Pieces ---------- */
  const left = () => { const m = A.toMidnight(), h = Math.floor(m / 60); return h ? `${fa(h)} ساعت و ${fa(m % 60)} دقیقه` : `${fa(m)} دقیقه`; };
  const link = (r) => (r.me ? U.href('profile.html', {}) : U.href('profile.html', { user: r.id }));
  function pod(r, place) {
    if (!r) return '<span></span>';
    return `<a class="pod is-${place}${r.me ? ' is-me' : ''}" href="${esc(link(r))}" aria-label="رتبه ${fa(place)}، ${r.me ? 'شما' : esc(r.name)}، ${num(r.value)} امتیاز">
      ${V.figure({ char: r.char, tier: r.tier, rank: r.globalRank })}${V.stand(place)}</a>`;
  }
  function podium(rows) {
    const at = (p) => rows.find((r) => r.rank === p);
    const name = (p) => { const r = at(p); return r ? `<div class="pod${r.me ? ' is-me' : ''}"><span class="pod-name">${r.me ? 'شما' : esc(r.name)}</span><span class="pod-score">${num(r.value)}</span></div>` : '<span></span>'; };
    return `<section class="card" aria-label="سه نفر اول">
      ${S.kind === 'daily' ? `<p class="now-note"><span>رتبه فعلی</span><span>${left()} تا پایان امروز</span></p>` : ''}
      <div class="podium">${pod(at(2), 2)}${pod(at(1), 1)}${pod(at(3), 3)}</div>
      <div class="pods-foot" aria-hidden="true">${name(2)}${name(1)}${name(3)}</div></section>`;
  }
  const rowInner = (r) => `<span class="rk-n">${r.rank ? fa(r.rank) : '–'}</span>${V.portrait({ char: r.char, tier: r.tier, rank: r.globalRank })}
      <span class="rk-who"><span class="rk-name">${r.me ? 'شما' : esc(r.name)}</span><span class="rk-tier">${r.note || `طبقه ${fa(r.tier)}`}</span></span><span class="rk-v">${num(r.value)}</span>`;
  const row = (r) => (r.gap ? '<li class="rk-gap" aria-label="رتبه‌های بین این دو نشون داده نشدن"><i></i><i></i><i></i></li>'
    : `<li><a class="rk${r.me ? ' is-me' : ''}" ${r.me ? 'id="me" aria-current="true"' : ''} data-rank="${r.rank}" href="${esc(link(r))}">${rowInner(r)}</a></li>`);

  const notice = (mark, title, text, action = '') => `<div class="notice enter"><div class="notice-mark">${U.stateIcon(mark)}</div><h2 class="notice-title">${title}</h2><p class="notice-text">${text}</p>${action}</div>`;
  function body() {
    if (S.phase === 'loading') return U.waiting('rank', 'در حال آوردن رتبه‌ها…');
    if (S.opt.empty) return notice('rank', 'هنوز کسی امتیاز نگرفته', 'اولین قبولی امروز، نفر اول این جدوله.', `<a class="btn btn-quiet notice-btn is-link" href="${esc(U.href('path.html', {}))}">ادامه یادگیری</a>`);
    const daily = S.kind === 'daily';
    const strip = S.opt.offline ? `<p class="strip"><span>آفلاینی. آخرین به‌روزرسانی ساعت ${A.faClock(Date.now() - 23 * 60000)}</span><button class="chip-btn on-paper" type="button" data-action="reload">تلاش دوباره</button></p>`
      : S.opt.closing && daily ? '<p class="strip"><span>در حال نهایی‌سازی نتایج دیروز</span></p>' : '';
    return `<div class="rank-how"><p>${daily ? 'پنج مرحله برتر امروزت، تا ۵٬۰۰۰ امتیاز' : 'بهترین امتیاز هر مرحله، با پاداش مدال'}</p>
        <button class="chip-btn on-paper" type="button" data-action="details">جزئیات</button></div>${strip}
      ${podium(S.rows)}
      <ol class="ranks" role="list">${S.rows.filter((r) => r.gap || r.rank > 3).map(row).join('')}</ol>`;
  }
  function head() {
    return `<div class="tab-bar"><h1 class="tab-title" id="tab-title">رتبه‌بندی</h1></div>
      <div class="switch" role="tablist" aria-label="جدول" data-on="${S.kind === 'daily' ? 1 : 0}">
        <button type="button" role="tab" data-kind="global" aria-selected="${S.kind === 'global'}">جهانی</button>
        <button type="button" role="tab" data-kind="daily" aria-selected="${S.kind === 'daily'}">روزانه</button></div>`;
  }

  /* ---------- The dock: your row while it is out of sight, or how to get one ---------- */
  function dock() {
    if (S.phase !== 'ready' || S.opt.empty) { el.dock.innerHTML = ''; el.dock.dataset.now = ''; return; }
    const { acc } = S, daily = S.kind === 'daily', rank = mine();
    const me = $('me'), box = el.body.getBoundingClientRect();
    let now = '';
    if (!rank) now = daily && acc.rank ? 'nopoints' : 'norank';
    else if (me) { const r = me.getBoundingClientRect(); now = r.top > box.bottom - 24 ? 'below' : r.bottom < box.top + 24 ? 'above' : ''; }
    const top = el.body.scrollTop > 700 ? 'top' : '';
    if (el.dock.dataset.now === now + top) return;
    el.dock.dataset.now = now + top;
    const bar = (r, tag = 'button', more = '') => `<${tag} class="rk is-me" ${more}>${rowInner(r)}</${tag}>`;
    const self = { me: true, char: acc.char, tier: acc.tier, globalRank: acc.rank, rank, value: daily ? acc.points : acc.score, note: daily ? `${fa(Math.min(5, acc.today.length))} از ۵ مرحله` : '' };
    el.dock.innerHTML = (top ? `<button class="jump" type="button" data-action="top" data-up>رفتن به صدر${icon('i-chevron', 18)}</button>` : '')
      + (now === 'norank' ? `<div class="mybar"><p>${acc.rank ? 'امروز هنوز امتیازی نگرفتی.' : 'برای اولین رتبه‌ات، در یک آزمون قبول شو.'}</p><a class="btn btn-primary is-link" href="${esc(U.href('path.html', {}))}">ادامه یادگیری</a></div>`
        : now === 'nopoints' ? `<div class="mybar">${bar({ ...self, note: 'امروز هنوز امتیازی نگرفتی' }, 'div')}</div>`
          : now ? `<div class="mybar">${bar(self, 'button', 'type="button" data-action="me" aria-label="جایگاه من"')}</div>` : '');
    V.paint(el.dock);
  }

  /* ---------- Details (V4) ---------- */
  function details() {
    const { acc } = S, daily = S.kind === 'daily';
    let html;
    if (daily) {
      const five = acc.today.slice(0, 5), out = acc.today.slice(5);
      html = `${five.length ? `<dl class="score-table">${five.map(([n, p]) => `<dt>مرحله ${fa(n)}</dt><dd>${fa(p)}</dd>`).join('')}
          ${out.map(([n, p]) => `<dt class="is-out">مرحله ${fa(n)}، بیرون از پنج امتیاز برتر</dt><dd class="is-out">${fa(p)}</dd>`).join('')}
          <dt class="score-total">مجموع امروز</dt><dd class="score-total">${num(acc.points)}</dd></dl>` : '<p class="sheet-text">امروز هنوز امتیازی نگرفتی.</p>'}
        <p class="score-note">از هر مرحله فقط بهترین قبولی امروز حساب می‌شه. هر شب ساعت ۱۲ به وقت تهران، سه نفر اول مدال می‌گیرند. در امتیاز مساوی، دقت، زمان، تعداد تلاش و زودتر رسیدن به‌ترتیب تعیین می‌کنن.</p>`;
    } else {
      const sum = Math.round(acc.score / (1 + acc.medals.bonus / 100));
      html = `<dl class="score-table"><dt>مجموع بهترین امتیازها، ${fa(acc.passed)} مرحله</dt><dd>${num(sum)}</dd>
          <dt>پاداش مدال‌ها</dt><dd>${U.pct(acc.medals.bonus)}</dd>
          <dt class="score-total">امتیاز جهانی</dt><dd class="score-total">${num(acc.score)}</dd></dl>
        <p class="score-note">هر طلا ٪۰٫۳، هر نقره ٪۰٫۲ و هر برنز ٪۰٫۱ پاداش دائمی داره، روی هم تا ٪۱۵. در امتیاز مساوی، دقت، زمان، تعداد تلاش و زودتر رسیدن به‌ترتیب تعیین می‌کنن.</p>`;
    }
    U.sheet({ title: daily ? 'امتیاز امروزت' : 'امتیاز جهانیت', body: html, actions: [{ id: 'close', label: 'بستن', kind: 'btn-quiet' }] });
  }
  // S9: the result of yesterday, once it is final
  function medal() {
    const { acc } = S, before = acc.medals.bonus, after = Math.min(15, before + 0.2), base = acc.score / (1 + before / 100);
    U.sheet({
      title: 'مدال نقره گرفتی', body: `<div class="won">${V.medal('silver')}<p class="sheet-text">نفر دوم رقابت ${A.faDate(Date.now() - 86400000)} شدی. پاداشت از ${U.pct(before)} به ${U.pct(after)} رسید و امتیاز جهانیت ${num(Math.round(base * (1 + after / 100)))} شد.</p></div>`,
      actions: [{ id: 'ok', label: 'باشه' }, { id: 'medals', label: 'همه مدال‌ها', kind: 'btn-text' }]
    }).then((id) => { if (id === 'medals') U.go('profile.html', { page: 'medals' }); });
    V.paint($('sheet'));
  }

  /* S6: someone's score changes while you watch. The two rows trade places; the page does not move under the finger. */
  function live() {
    const me = $('me'); if (!me) return;
    const li = me.parentElement, other = li.previousElementSibling; if (!other || other.classList.contains('rk-gap')) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, i = S.rows.findIndex((r) => r.me), up = S.rows[i - 1], self = S.rows[i];
    if (!up || up.gap) return;
    self.value = up.value + 40; [self.rank, up.rank] = [up.rank, self.rank]; S.rows.splice(i - 1, 2, self, up);
    S.acc.rank = self.rank; S.acc.score = self.value;
    const a = li.offsetTop, b = other.offsetTop, place = el.body.scrollTop;
    li.outerHTML = row(self); other.outerHTML = row(up);
    const nLi = $('me').parentElement, nOther = nLi.previousElementSibling;
    nLi.parentElement.insertBefore(nLi, nOther);
    V.paint(nLi.parentElement); el.body.scrollTop = place;
    if (!still) [[nLi, a - b], [nOther, b - a]].forEach(([n, d]) => n.animate([{ transform: `translateY(${d}px)`, zIndex: 1 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }));
    U.toast(`یک پله بالا رفتی: رتبه ${fa(self.rank)}`);
  }

  /* ---------- Rendering ---------- */
  function render() {
    el.head.innerHTML = head();
    el.body.innerHTML = body();
    V.paint(el.body);
    el.dock.dataset.now = '?'; edge(); syncPanel({ id: S.acc?.id || 'me', code: S.code });
  }
  function edge() { el.head.toggleAttribute('data-edge', el.body.scrollTop > 2); dock(); }
  const toRow = (node, smooth) => {
    const box = el.body, k = box.getBoundingClientRect().height / box.offsetHeight || 1;
    const top = box.scrollTop + (node.getBoundingClientRect().top - box.getBoundingClientRect().top) / k - box.clientHeight / 2 + 60;
    box.scrollTo({ top, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
  };
  function table(kind) { S.kind = kind; S.rows = A.board(kind, S.acc); }

  const ACTIONS = {
    details, reload: () => { if (navigator.onLine) { S.opt = {}; S.code = null; S.phase = 'loading'; render(); setTimeout(() => { S.phase = 'ready'; render(); }, 900); } else U.toast('هنوز به اینترنت وصل نیستی.'); },
    me: () => toRow($('me'), true),
    top: () => el.body.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  };
  $('screen').addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]'), k = e.target.closest('[data-kind]'), person = e.target.closest('a.rk, a.pod');
    if (a) ACTIONS[a.dataset.action]?.();
    else if (k && k.dataset.kind !== S.kind && S.phase === 'ready') {
      table(k.dataset.kind); S.code = null; S.opt = {};
      el.head.querySelector('.switch').dataset.on = S.kind === 'daily' ? 1 : 0;
      el.head.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.kind === S.kind)));
      el.body.innerHTML = body(); V.paint(el.body); el.body.scrollTop = 0; el.dock.dataset.now = '?'; edge();
      syncPanel({ id: S.acc.id, code: null });
    } else if (person) { if (U.EMBED) e.preventDefault(); A.store.set(KEEP, JSON.stringify({ u: S.acc.id, kind: S.kind, top: el.body.scrollTop }), sessionStorage); }
  });
  el.head.addEventListener('keydown', (e) => {               // the two tabs answer to the arrow keys
    if (!/^Arrow(Left|Right)$/.test(e.key) || !e.target.closest('[data-kind]')) return;
    const other = el.head.querySelector('[data-kind][aria-selected="false"]'); other.click(); other.focus();
  });
  el.body.addEventListener('scroll', edge, { passive: true });

  function open({ u, t, me, near, sheet, patch, phase, back, ...opt }) {
    S.acc = A.account(u, patch); S.opt = opt; S.phase = phase || 'ready';
    table(t === 'daily' ? 'daily' : 'global');
    let kept = null;
    if (back) { try { kept = JSON.parse(A.store.get(KEEP, sessionStorage)); } catch { /* nothing kept */ } if (kept?.u === S.acc.id) table(kept.kind); else kept = null; }
    el.tabs.innerHTML = U.tabbar('rank');
    render();
    if (S.phase !== 'ready') return;
    if (kept) el.body.scrollTop = kept.top;
    else if (me && $('me')) toRow($('me'));
    else if (near) toRow(el.body.querySelector(`[data-rank="${near}"]`));
    edge();
    if (sheet) details();
    if (opt.medal) medal();
    if (opt.live) setTimeout(live, 1400);
    clearInterval(open.clock);
    open.clock = setInterval(() => { const n = el.body.querySelector('.now-note span:last-child'); if (n) n.textContent = `${left()} تا پایان امروز`; }, 20000);
  }

  /* ---------- Review panel ---------- */
  const syncPanel = A.panel({
    title: 'پیش‌نمایش رتبه‌بندی',
    note: 'این پنل در اپ نیست. سرور نداریم، پس رقیب‌ها نمونه‌ن؛ «خودم» با امتیاز واقعی آزمون‌های همین مرورگر بینشون می‌شینه.',
    routes: [['V1', 'جهانی'], ['V2', 'روزانه'], ['V3', 'اطراف من'], ['V4', 'جزئیات من'], ['V5', 'بازگشت']],
    states: [['S1', 'بدون رتبه'], ['S2', 'بدون امتیاز امروز'], ['S3', 'کمتر از ۵ مرحله'], ['S4', 'جای مرحله عوض شده'], ['S5', 'در سه نفر اول'], ['S6', 'جابه‌جایی زنده'], ['S7', 'امتیاز مساوی'], ['S8', 'پایان روز'], ['S9', 'مدال قطعی'], ['S10', 'جدول خالی'], ['S11', 'بارگذاری'], ['S12', 'قطع ارتباط']],
    pick: (code) => { if (code) visit({ [code[0] === 'V' ? 'v' : 's']: code }); else syncPanel({ id: S.acc.id, code: S.code }); },
    who: (id) => visit(id === 'me' ? {} : { u: id })
  });
  function visit(q) { location.replace(`rank.html?${new URLSearchParams({ ...q, theme: U.theme() })}`); }

  U.boot();
  const p = Object.fromEntries(U.params), code = p.v || p.s;
  S.code = SAMPLE[code] ? code : null;
  const start = SAMPLE[code] ? { ...SAMPLE[code] } : { u: p.u, t: p.t, me: p.me, back: p.back };
  if (SAMPLE[code]) U.params.set('u', start.u);
  // Coming back with the browser's own back button: the same table and place (V5).
  if (!SAMPLE[code] && performance.getEntriesByType('navigation')[0]?.type === 'back_forward') start.back = 1;
  open(start);
})();
