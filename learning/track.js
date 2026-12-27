/*
 * Gramma — what belongs to one learning track (grammar today, words later): its streak, level, performance and map.
 *
 * Every track keeps its own numbers, so these views take the track's own data (t) and never the account's. The track's
 * page (path.js) opens them from the ⋮ menu; the profile shows each track's summary (app-data.js, TRACKS).
 *   t: { passed, total, current, tier, streak: [now, best], active(daysBack), stats, record(stage), saved, locked(stage) }
 */
window.GrammaTrack = (function () {
  'use strict';

  const A = window.GrammaApp, V = window.GrammaAvatar, U = window.GrammaShell;
  const { fa, pct, of, esc } = U;
  const DASH = '–', LEVELS = A.TOTAL / A.PER_TIER;
  const icon = (id, size = 24) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const hours = (min) => (min == null ? DASH : min >= 60 ? `${fa(Math.round(min / 60))} ساعت` : `${fa(min)} دقیقه`);
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  /* ---------- Shared pieces ---------- */
  const tile = (label, value, tag = 'div', attr = '') => `<${tag} class="tile" ${attr}><small>${label}</small><b>${value}</b></${tag}>`;
  const gauge = (top, side, share) => `<div class="gauge"><p class="gauge-top"><b>${top}</b>${side ? `<span>${side}</span>` : ''}</p><span class="gauge-bar" aria-hidden="true"><i style="inline-size:${share}%"></i></span></div>`;

  /* ---------- The ⋮ menu: every view with the number it opens on ---------- */
  const menu = (t) => [
    { id: 'streak', icon: 'i-flame', label: 'استریک', value: t.streak[1] ? `${fa(t.streak[0])} روز` : DASH },
    { id: 'level', icon: 'i-level', label: 'سطح', value: of(fa(t.tier), fa(LEVELS)) },
    { id: 'stats', icon: 'i-target', label: 'عملکرد', value: t.stats ? pct(t.stats.acc) : DASH },
    { id: 'map', icon: 'i-map', label: 'نقشه', value: of(fa(t.passed), fa(t.total)) },
    { id: 'saved', icon: 'i-bookmark', label: 'ذخیره‌شده‌ها', value: fa(t.saved.size) }
  ];

  /* ---------- Streak ----------
   * How many days, how far that is from the record, and the last seven days, today last: a window each onto one fire
   * that grows as the days add up. */
  const FULL = 14;                                           // two weeks in a row: every window is full
  const heat = (t, back) => { let n = 0; while (n < FULL && t.active(back + n)) n++; return n && 0.28 + 0.6 * (n / Math.min(FULL, Math.max(t.streak[0], 7))) ** 1.6; };   // by how long the streak was that day
  function fire(t, back) {
    if (!t.active(back)) return '';
    const now = heat(t, back), edge = (x) => (x ? (now + x) / 2 : now);   // it runs on into a neighbour that burns too
    return V.ember([edge(back && heat(t, back - 1)), now, edge(heat(t, back + 1))], back);
  }
  function streak(t) {
    const [run, best] = t.streak;
    const week = Array.from({ length: 7 }, (_, i) => 6 - i).map((back) => {
      const day = Date.now() - back * 86400000, on = t.active(back);
      return `<li class="${on ? 'is-on' : ''}${back ? '' : ' is-today'}"><i>${fire(t, back)}</i><small aria-hidden="true">${A.faDate(day, { weekday: 'narrow' })}</small><span class="sr-only">${back ? A.faDate(day, { weekday: 'long' }) : 'امروز'}، ${on ? 'تمرین کردی' : 'بدون تمرین'}</span></li>`;
    }).join('');
    return `<div class="card streak">${gauge(best ? `${fa(run)}<small>روز</small>` : DASH, best ? `رکورد ${fa(best)}` : '', best ? Math.round((100 * run) / best) : 0)}<ol class="week" role="list">${week}</ol></div>`;
  }

  /* ---------- Performance ---------- */
  const stats = ({ stats: s }) => `<div class="card"><div class="tiles">${tile('دقت', s ? pct(s.acc) : DASH)}${tile('میانگین هر سؤال', s ? `${fa(s.sec)} ثانیه` : DASH)}${tile('قبولی در تلاش اول', s ? pct(s.first) : DASH)}${tile('زمان یادگیری', s ? hours(s.min) : DASH)}</div></div>`;

  /* ---------- Level: the guide, around the one you are on ---------- */
  function level(t) {
    const span = (n) => [(n - 1) * A.PER_TIER + 1, n * A.PER_TIER], from = Math.max(1, Math.min(LEVELS - 4, t.tier - 1));
    return `<div class="part"><p class="lead">هر ${fa(A.PER_TIER)} مرحله، ظاهر کاراکترت عوض می‌شه.</p>
      <section class="card"><ul class="guide" role="list">${Array.from({ length: 5 }, (_, i) => from + i).map((n) => { const [f, l] = span(n); return `<li${n === t.tier ? ' aria-current="true"' : ''}>${V.figure({ char: t.char, tier: n, rank: null }, { size: 64, still: true })}<span>سطح ${fa(n)}<br><small>مرحله ${fa(f)} تا ${fa(l)}</small></span><small>${n === t.tier ? 'سطح فعلی' : n < t.tier ? 'گذروندی' : ''}</small></li>`; }).join('')}</ul></section>
      <p class="path-more">${t.tier < LEVELS ? `سطح ${fa(t.tier + 1)} بعد از مرحله ${fa(span(t.tier)[1])}` : 'بالاترین سطح رو داری.'}</p></div>`;
  }

  /* ---------- The map: a canvas, one pixel per stage, from the right ----------
   * One map per page: map.open(t) starts it, html() and dock() are its body and the chosen stage's bar, and draw() paints
   * it once it is on the page. */
  const ZOOM = [40, 20, 10], quality = (r) => (r >= 900 ? 4 : r >= 800 ? 3 : r >= 700 ? 2 : 1);
  const map = {
    t: null, pick: 1, cols: 20,
    open(t, pick) { Object.assign(map, { t, pick: pick || t.current || t.total }); },
    html() {
      const { t, cols } = map, zoom = (n, label, id, off) => U.headBtn(id, label, `data-action="zoom" data-n="${n}"`, off);
      return `<div class="part"><div class="part-head map-head"><h2 class="part-title">${of(fa(t.passed), fa(t.total))} مرحله</h2><div class="zoom">${zoom(1, 'بزرگ‌تر', 'i-plus', cols <= 10)}${zoom(-1, 'کوچک‌تر', 'i-minus', cols >= 40)}</div></div>
        <section class="card"><ul class="map-key" aria-label="رنگ هر مرحله، کیفیت رکورد">${[['زیر ۷۰۰', 1], ['تا ۸۰۰', 2], ['تا ۹۰۰', 3], ['۹۰۰ به بالا', 4]].map(([l, q]) => `<li><i style="background:var(--q${q})"></i>${l}</li>`).join('')}<li><i style="background:var(--line)"></i>قفل</li></ul>
        <div class="map-pad"><span class="map"><canvas role="img" aria-label="نقشه ${fa(t.total)} مرحله، ${fa(t.passed)} تا گذشته"></canvas>${t.current ? '<i></i>' : ''}<u></u></span></div></section></div>`;
    },
    dock() {
      const { t, pick: n } = map, s = A.stage(n), go = (label, action) => `<button class="btn btn-primary" type="button" data-action="${action}" data-n="${n}">${label}</button>`;
      let note = 'قفل است', action = '';
      if (n <= t.passed) { note = `قبول شدی، رکورد ${fa(t.record(n))}`; action = t.locked(n) ? go('تمدید اشتراک', 'renew') : go('مرور مرحله', 'stage'); }
      else if (n === t.current) { note = 'مرحله فعلی'; action = t.locked(n) ? go(t.sub === 'expired' ? 'تمدید اشتراک' : 'مشاهده اشتراک‌ها', 'renew') : go('ادامه یادگیری', 'stage'); }
      return `<div class="pick" role="group" aria-label="مرحله انتخاب‌شده"><div class="pick-top">
          <button class="icon-btn" type="button" data-action="step" data-n="-1" aria-label="مرحله قبل"${n <= 1 ? ' disabled' : ''}>${icon('i-back')}</button>
          <div><p class="stg-fa">مرحله ${fa(n)}، ${note}</p>${n <= (t.current || t.total) ? `<p class="stg-note" lang="en" dir="ltr">${esc(s.title)}</p>` : ''}</div>
          <button class="icon-btn" type="button" data-action="step" data-n="1" aria-label="مرحله بعد"${n >= t.total ? ' disabled' : ''}>${icon('i-back')}</button></div>${action}</div>`;
    },
    draw(root) {
      const box = root.querySelector('.map'), { t, cols, pick } = map, wide = box?.clientWidth;
      if (!wide) return;
      const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), rows = Math.ceil(t.total / cols), dpr = 2, cell = wide / cols, gap = cols >= 40 ? 1 : 2;
      cv.width = wide * dpr; cv.height = cell * rows * dpr; cv.style.height = `${cell * rows}px`;
      const at = (n) => ({ x: wide - (((n - 1) % cols) + 1) * cell + gap / 2, y: Math.floor((n - 1) / cols) * cell + gap / 2 }), tone = [1, 2, 3, 4].map((q) => css(`--q${q}`)), off = css('--line');
      for (let n = 1; n <= t.total; n++) {
        const { x, y } = at(n);
        ctx.fillStyle = n <= t.passed ? tone[quality(t.record(n)) - 1] : off;
        ctx.fillRect(x * dpr, y * dpr, (cell - gap) * dpr, (cell - gap) * dpr);
      }
      const put = (node, n) => { if (node) Object.assign(node.style, { left: `${at(n).x}px`, top: `${at(n).y}px`, width: `${cell - gap}px`, height: `${cell - gap}px` }); };
      put(box.querySelector('i'), t.current); put(box.querySelector('u'), pick);
    },
    // The chosen row's middle in the list, and what the pinned head and the dock leave in sight
    place(body, dock) {
      const box = body.querySelector('.map'), cell = box.clientWidth / map.cols, v = U.view(body);
      return { y: (box.getBoundingClientRect().top - v.top) / v.k + body.scrollTop + (Math.floor((map.pick - 1) / map.cols) + 0.5) * cell, top: body.querySelector('.map-head').offsetHeight, room: v.height - dock.offsetHeight };
    },
    centre(body, dock) { const { y, top, room } = map.place(body, dock); body.scrollTop = Math.max(0, y - top - (room - top) / 2); },
    inSight(body, dock) { const { y, top, room } = map.place(body, dock); return y >= body.scrollTop + top + 20 && y <= body.scrollTop + room - 40; },
    zoom(n) { map.cols = ZOOM[Math.max(0, Math.min(2, ZOOM.indexOf(map.cols) + n))]; },
    step(n) { map.pick = Math.max(1, Math.min(map.t.total, map.pick + n)); },
    // The stage under a finger; false outside the last one
    hit(e) {
      const box = e.target.closest('.map'); if (!box) return false;
      const r = box.getBoundingClientRect(), cell = r.width / map.cols, n = Math.floor((e.clientY - r.top) / cell) * map.cols + Math.floor((r.right - e.clientX) / cell) + 1;
      if (n < 1 || n > map.t.total) return false;
      map.pick = n; return true;
    }
  };

  /* ---------- The summary on a profile: one card for each track ----------
   * Your own leads to the track. Somebody else's has only what is public: how far they are and their level. */
  function summary({ name, page }, t, own) {
    const total = t.total || A.TOTAL, share = Math.round((1000 * t.passed) / total) / 10;
    const lvl = tile('سطح', of(fa(t.tier), fa(LEVELS))), head = gauge(name, of(fa(t.passed), fa(total)), share);
    if (!own) return `<section class="card" aria-label="${name}">${head}<div class="tiles is-1">${lvl}</div></section>`;
    const [run, best] = t.streak;
    return `<a class="card track" href="${esc(U.href(page, {}))}">${head}<div class="tiles is-3">${lvl}<div class="tile has-ember"><span><small>استریک</small><b>${best ? fa(run) : DASH}</b></span>${best ? `<i>${run ? fire(t, t.active(0) ? 0 : 1) : ''}</i>` : ''}</div>${tile('دقت', t.stats ? pct(t.stats.acc) : DASH)}</div></a>`;
  }

  return { menu, streak, stats, level, map, summary, tile };
})();
