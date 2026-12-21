/*
 * Gramma — test results (spec 1-MD/Gramma-03-Assessment-Results.pdf).
 *
 * Pass or fail and why, the score and time, the record, then every answer next to the right one,
 * with a way back to the lesson. No generated explanations.
 *
 * URL: results.html?lesson=<stage>  attempt=<id>  v=V1..V5  s=S1..S10  theme=light|dark  embed=1
 *   attempt   one attempt saved in this browser by the test page
 *   (neither) the latest finished attempt here, or else the V1 sample
 *   v / s     a sample result built from the real questions, for the preview and the gallery
 */
(function () {
  'use strict';

  const DB = window.GrammaDB, X = window.GrammaExam, U = window.GrammaShell;
  const { $, fa, esc } = U;
  const el = {
    title: $('lesson-title'), level: $('lesson-level'), exit: $('btn-exit'),
    body: $('body'), foot: $('foot'),
    pvVariant: $('pv-variant'), pvStates: $('pv-states'), pvTheme: $('pv-theme'), pvCurrent: $('pv-current')
  };

  const VARIANTS = ['V1', 'V2', 'V3', 'V4', 'V5'];
  const STATES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'];
  const pv = (k, list) => (list.includes(U.params.get(k)) ? U.params.get(k) : null);
  const S = {
    stage: Math.max(1, Number(U.params.get('lesson')) || 1),
    variant: pv('v', VARIANTS),
    state: pv('s', STATES),
    test: null,
    attempt: null,
    source: '',        // "attempt", "latest" or "sample"
    phase: 'loading',  // loading | error | result
    open: new Set()
  };

  /* ---------- Samples (preview and gallery) ----------
   * Real questions, made-up answers: which questions are answered wrong and how long it took.
   * V1 is the spec's sample: 3 of 4 right in 40 seconds, 760 of 1000. */
  const DAY = 864e5;
  function seeded(seed) {   // the same shuffles every time, so a gallery frame never changes
    return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function made(wrong, ms, past, ago = 0) {
    const t = S.test, now = Date.now() - ago;
    const items = X.pick(t, past, seeded(7 + past.length));
    const key = (id) => t.bank.find((b) => b.id === id).answerKey;
    items.forEach((it, k) => {
      it.choice = wrong.includes(k) ? it.order.find((o) => o !== key(it.id)) : key(it.id);
      it.ms = Math.round(ms / items.length);
    });
    const a = { id: `sample-${past.length}-${ago}`, sample: true, stage: S.stage, at: now, day: X.dayKey(new Date(now)), items, ms };
    a.result = X.grade(t, a, past);
    a.standing = X.standing(a.result, past);
    return a;
  }
  function sample(variant, state) {
    if (state === 'S1') return made([], 32000, []);
    if (state === 'S2') return made([0, 1], 52000, []);       // 2 of 4, one wrong in each category
    if (state === 'S3') return made([0, 2], 55000, []);       // both "I am" questions wrong
    switch (variant) {
      case 'V2': return made([0, 2], 55000, []);
      case 'V3': { const p = made([2], 60000, [], DAY); return made([], 36000, [p]); }
      case 'V4': { const p = made([], 30000, [], DAY); return made([1], 48000, [p]); }
      case 'V5': { const p = made([2], 40000, [], DAY); return made([0, 2], 58000, [p]); }
      default: return made([2], 40000, []);
    }
  }

  /* ---------- Loading ---------- */
  async function load() {
    S.phase = 'loading';
    render();
    if (S.state === 'S9') return;                       // preview: stay on "fetching the result"
    try {
      S.test = await DB.test(S.stage);
      if (S.state === 'S10') throw new Error('preview');
    } catch {
      S.phase = 'error';
      render();
      return;
    }
    pickAttempt();
    S.phase = S.attempt ? 'result' : 'error';
    render();
    if (S.state === 'S6') details();
    if (S.state === 'S4' || S.state === 'S5') el.body.querySelector('.ans-row[aria-expanded="true"]')?.scrollIntoView({ block: 'center' });
  }

  function pickAttempt() {
    const id = U.params.get('attempt');
    const mine = U.EMBED ? [] : X.attempts(S.stage).filter((a) => a.result);
    if (!S.variant && !S.state) {
      S.attempt = id ? mine.find((a) => a.id === id) : mine[mine.length - 1];
      S.source = id ? 'attempt' : 'latest';
      if (S.attempt || id) return;
    }
    S.attempt = sample(S.variant || 'V1', S.state);
    S.source = 'sample';
    S.variant = S.attempt.standing.variant;
    if (S.state === 'S4' || S.state === 'S5') {
      const firstWrong = S.attempt.result.items.findIndex((it) => !it.correct);
      S.open = new Set([Math.max(0, firstWrong)]);
    }
  }

  /* ---------- Text ---------- */
  const TITLES = {
    V1: 'مرحله را گذراندی',
    V2: 'هنوز قبول نشدی',
    V3: 'رکوردت را بهتر کردی',
    V4: 'قبول شدی',
    V5: 'این بار قبول نشدی'
  };
  function reasonText(x) {
    const none = x.right === 0;
    const did = none ? 'به هیچ‌کدام درست جواب ندادی' : `فقط به ${fa(x.right)} سؤال درست جواب دادی`;
    const where = x.kind === 'category' ? `در دستهٔ <bdi lang="en">${esc(x.name)}</bdi>، از ${fa(x.total)} سؤال` : `از ${fa(x.total)} سؤال`;
    return `${where} ${did}. برای قبولی حداقل ${fa(x.need)} پاسخ درست لازم بود.`;
  }
  // The sentence with the answer in it, marked: green line for right, red line for wrong.
  function marked(Q, key, mark) {
    const word = Q.options[key];
    const tag = mark === 'ok' ? 'strong' : 'span';
    if (Q.prompt && Q.prompt.includes('___')) {
      const [a, b] = Q.prompt.split('___');
      return `${esc(a)}<${tag} class="${mark}">${esc(word)}</${tag}>${esc(b)}`;
    }
    return `<${tag} class="${mark}">${esc(word)}</${tag}>`;
  }
  const en = (s) => `<bdi lang="en">${esc(s)}</bdi>`;

  /* ---------- Rendering ----------
   * The verdict first: a pixel badge on a field of pixels in the result's colour, the title and one line
   * (and, for a fail, why). Then the score card: the score out of 1000, one bar, four figures. */
  function verdictHTML(r, st) {
    const course = S.state === 'S8', locked = S.state === 'S7', all = r.right === r.total;
    const title = course ? 'دوره را تمام کردی' : TITLES[st.variant];
    let line;
    if (r.passed) {
      const got = all ? 'همه پاسخ‌ها درست بود.' : `${fa(r.right)} از ${fa(r.total)} پاسخ درست بود.`;
      if (course) line = `${got} این آخرین مرحلهٔ دوره بود؛ هر وقت خواستی، می‌تونی رکوردهات رو بهتر کنی.`;
      else if (locked) line = `درس‌های رایگان تموم شد. برای مرحلهٔ ${fa(S.stage + 1)} اشتراک لازمه.`;
      else if (st.variant === 'V3') line = `<bdi dir="ltr">+${fa(st.gain)}</bdi> امتیاز بیشتر از رکورد قبلی‌ات.`;
      else if (st.variant === 'V4') line = `${got} رکوردت همون ${fa(st.best)} امتیاز می‌مونه.`;
      else line = `${got} مرحلهٔ ${fa(S.stage + 1)} برات باز شد.`;
    } else {
      line = `${fa(r.right)} از ${fa(r.total)} پاسخ درست بود.${st.variant === 'V5' ? ' قبولی قبلی‌ات محفوظ است.' : ''}`;
    }
    // The badge, from the notebook's world: the graduation cap when the course is done, a gold star sticker
    // for every answer right, the notebook strapped shut when the free lessons end, the teacher's tick for any
    // other pass, and the eraser rubbing out the red cross for a fail.
    const icon = !r.passed ? 'retry' : course ? 'course' : all ? 'star' : locked ? 'locked' : 'done';
    const tone = !r.passed ? ' is-fail' : icon === 'star' || icon === 'course' ? ' is-star' : icon === 'locked' ? ' is-locked' : '';
    const reasons = r.passed ? '' : `<ul class="reasons" role="list">${r.reasons.map((x) =>
      `<li>${U.TICK.wrong}<span>${reasonText(x)}</span></li>`).join('')}</ul>`;
    return `<section class="verdict${tone}" aria-labelledby="verdict-title">
      <div class="badge">${U.stateIcon(icon)}</div>
      <h2 class="verdict-title" id="verdict-title">${title}</h2>
      <p class="verdict-text">${line}</p>
      ${reasons}
    </section>`;
  }

  // The score card: performance out of 1000 as one bar (accuracy, then speed, after the attempt factor),
  // then answers right, total time, today's attempt and the record for this stage.
  function scoreHTML(a) {
    const r = a.result, st = a.standing;
    const k = r.coef / 10;                                       // points to percent of 1000, after the factor
    const coef = r.coef === 1 ? '' : `<li class="key-note">ضریب تلاش ${U.ordinal(r.attemptToday)} امروز <bdi dir="ltr">×${fa(r.coef).replace('.', '٫')}</bdi></li>`;
    return `<section class="score" aria-labelledby="score-title">
      <div class="score-head">
        <h2 class="score-title" id="score-title">امتیاز عملکرد</h2>
        <button class="link-btn" type="button" data-action="details">جزئیات امتیاز</button>
      </div>
      <p class="score-num"><b data-to="${r.performance}">${fa(r.performance)}</b><span>از ${fa(1000)}</span></p>
      <div class="meter" role="img" aria-label="دقت ${fa(r.accuracyPts)} و سرعت ${fa(r.speedPts)} امتیاز">
        <span class="meter-fill"><span class="meter-acc" style="width:${(r.accuracyPts * k).toFixed(2)}%"></span><span class="meter-speed" style="width:${(r.speedPts * k).toFixed(2)}%"></span></span>
      </div>
      <ul class="meter-key" role="list">
        <li><i class="key-acc" aria-hidden="true"></i>دقت <b>${fa(r.accuracyPts)}</b> از ${fa(800)}</li>
        <li><i class="key-speed" aria-hidden="true"></i>سرعت <b>${fa(r.speedPts)}</b> از ${fa(200)}</li>
        ${coef}
      </ul>
      <dl class="stats">
        <div><dt>پاسخ درست</dt><dd>${fa(r.right)} <small>از ${fa(r.total)}</small></dd></div>
        <div><dt>زمان کل</dt><dd>${U.duration(a.ms)}</dd></div>
        <div><dt>تلاش امروز</dt><dd>${U.ordinal(r.attemptToday)}</dd></div>
        <div><dt>رکورد این مرحله</dt><dd>${recordHTML(r, st)}</dd></div>
      </dl>
    </section>`;
  }

  function recordHTML(r, st) {
    const note = (t) => `<small class="note">${t}</small>`;
    if (r.passed && st.prevBest !== null && st.gain > 0)          // V3
      return `${fa(st.best)} <span class="gain"><bdi dir="ltr">+${fa(st.gain)}</bdi></span>${note(`قبلاً ${fa(st.prevBest)}`)}`;
    if (r.passed && st.prevBest !== null) return `${fa(st.best)}${note(`این بار ${fa(r.performance)}`)}`;   // V4
    if (r.passed) return `${fa(st.best)}${note('اولین رکوردت')}`;                                                // V1
    if (st.prevBest !== null) return `${fa(st.prevBest)}${note('این تلاش حساب نمی‌شه')}`;                      // V5
    return `–${note('فقط با قبولی ثبت می‌شه')}`;                                                                  // V2
  }

  // The score counts up with the bar, unless motion is reduced or the page is a still (gallery).
  function countUp() {
    const b = el.body.querySelector('.score-num b[data-to]');
    if (!b || U.EMBED || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = Number(b.dataset.to), t0 = performance.now() + 360, dur = 900;
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - t, 4);
      b.textContent = fa(Math.round(to * e));
      if (t < 1 && b.isConnected) requestAnimationFrame(step);
    };
    b.textContent = fa(0);
    requestAnimationFrame(step);
  }

  function answersHTML(a) {
    const rows = a.result.items.map((it, k) => {
      const Q = S.test.bank.find((b) => b.id === it.id);
      const open = S.open.has(k);
      const lines = it.correct
        ? `<p class="ans-line"><span class="ans-label">انتخاب شما، درست</span><span class="ans-sentence" lang="en">${marked(Q, it.choice, 'ok')}</span></p>`
        : `<p class="ans-line"><span class="ans-label">انتخاب شما</span><span class="ans-sentence" lang="en">${marked(Q, it.choice, 'err')}</span></p>
           <p class="ans-line"><span class="ans-label">پاسخ صحیح</span><span class="ans-sentence" lang="en">${marked(Q, Q.answerKey, 'ok')}</span></p>`;
      return `<li class="ans ${it.correct ? 'is-right' : 'is-wrong'}">
        <button class="ans-row" type="button" aria-expanded="${open}" aria-controls="ans-${k}" data-row="${k}">
          <span class="ans-num">${fa(k + 1)}</span>
          ${U.TICK[it.correct ? 'right' : 'wrong']}
          <span class="ans-main">
            <span class="ans-q" lang="en" dir="ltr">${esc(Q.prompt || Q.instruction)}</span>
            <span class="ans-meta"><b>${it.correct ? 'درست' : 'اشتباه'}</b>، دستهٔ ${en(it.category)}</span>
          </span>
          <svg class="chev" width="20" height="20" aria-hidden="true"><use href="#i-chevron"/></svg>
        </button>
        <div class="ans-detail" id="ans-${k}"${open ? '' : ' hidden'}>
          ${Q.prompt ? `<p class="ans-task" lang="en" dir="ltr">${esc(Q.instruction)}</p>` : ''}
          ${lines}
          <button class="btn btn-text" type="button" data-action="lesson">مرور آموزش</button>
        </div>
      </li>`;
    }).join('');
    return `<section class="answers" aria-labelledby="answers-title">
      <h2 class="answers-title" id="answers-title">پاسخ‌ها</h2>
      <ol class="ans-list" role="list">${rows}</ol>
    </section>`;
  }

  const skeleton = () => `<div class="skeleton res-skeleton" aria-hidden="true">
      <div class="sk sk-mark"></div>
      <div class="sk sk-line"></div>
      <div class="sk sk-slip"></div>
      <div class="sk sk-list"></div>
    </div>`;

  function body() {
    if (S.phase === 'loading') return `<p class="loading-note" role="status">در حال دریافت نتیجه…</p>${skeleton()}`;
    if (S.phase === 'error') return `<div class="notice enter">
        <div class="notice-mark">${U.stateIcon('error')}</div>
        <h2 class="notice-title">نتیجه دریافت نشد</h2>
        <p class="notice-text">${S.source === 'attempt' || S.state === 'S10'
          ? 'آزمونت ثبت شده؛ فقط نتیجه‌اش به گوشی نرسید. اینترنتت رو بررسی کن و دوباره دریافتش کن.'
          : 'در این مرورگر هنوز آزمونی تموم نشده. اول آزمون این مرحله رو بده.'}</p>
      </div>`;
    const a = S.attempt;
    return `<div class="res">${verdictHTML(a.result, a.standing)}${scoreHTML(a)}${answersHTML(a)}</div>`;
  }

  const btn = (action, label, kind = 'btn-primary') => `<button class="btn ${kind}" type="button" data-action="${action}">${label}</button>`;
  function foot() {
    if (S.phase === 'loading') return '';
    if (S.phase === 'error') return S.source === 'attempt' || S.state === 'S10' ? btn('reload', 'دریافت دوباره') : btn('take', 'شروع آزمون');
    const r = S.attempt.result;
    if (S.state === 'S8') return btn('path', 'بازگشت به مسیر');
    if (S.state === 'S7') return btn('subscribe', 'خرید اشتراک') + btn('path', 'بازگشت به مسیر', 'btn-text');
    if (!r.passed) return btn('retry', 'تلاش دوباره') + btn('lesson', 'مرور آموزش', 'btn-text');
    return (S.attempt.standing.variant === 'V1' ? btn('next', 'مرحله بعد') : btn('path', 'ادامه مسیر')) + btn('improve', 'بهبود رکورد', 'btn-text');
  }

  function render() {
    el.title.textContent = S.test ? S.test.title : '';
    el.level.textContent = `Test ${S.stage} results`;
    el.body.innerHTML = body();
    el.foot.innerHTML = foot();
    el.foot.hidden = !el.foot.innerHTML;
    if (S.phase === 'result') countUp();
    syncPreview();
  }

  /* ---------- Score details (S6) ---------- */
  function details() {
    const r = S.attempt.result, st = S.attempt.standing;
    const coef = r.coef === 1 ? '×۱' : `×${fa(r.coef).replace('.', '٫')}`;
    U.sheet({
      title: 'جزئیات امتیاز',
      body: `<dl class="score-table">
          <dt>دقت، ${fa(r.right)} از ${fa(r.total)} درست</dt><dd>${fa(r.accuracyPts)} از ${fa(800)}</dd>
          <dt>سرعت، میانگین ${fa(Math.round(r.avgSec))} ثانیه برای هر سؤال</dt><dd>${fa(r.speedPts)} از ${fa(200)}</dd>
          <dt>ضریب تلاش ${U.ordinal(r.attemptToday)} امروز</dt><dd><bdi dir="ltr">${coef}</bdi></dd>
          <dt class="score-total">امتیاز این آزمون</dt><dd class="score-total">${fa(r.performance)}</dd>
          <dt>بهترین امتیازت در این مرحله</dt><dd>${st.best ? fa(st.best) : '–'}</dd>
        </dl>
        <p class="score-note">رتبه‌های روزانه و کلی در اپ از سرور می‌آن و اینجا نیستن.</p>`,
      actions: [{ id: 'close', label: 'بستن', kind: 'btn-quiet' }]
    }).then(() => syncPreview());
    syncPreview();
  }

  /* ---------- Actions ---------- */
  const go = (page, q) => { if (!U.EMBED) location.href = U.href(page, q); };
  const ACTIONS = {
    reload: () => { if (S.state === 'S10') S.state = null; load(); },
    take: () => go('test.html', { lesson: S.stage }),
    retry: () => go('test.html', { lesson: S.stage }),
    improve: () => go('test.html', { lesson: S.stage }),
    lesson: () => go('index.html', { lesson: S.stage, v: 'V4' }),
    path: () => U.toast(`در اپ: برمی‌گردی به مسیر، روی مرحلهٔ ${fa(S.stage)}.`),
    subscribe: () => U.toast('در اپ: صفحهٔ خرید اشتراک باز می‌شه.'),
    details,
    next: async () => {
      const rows = await DB.lessons().catch(() => []);
      if (rows.some((l) => l.stage === S.stage + 1)) go('index.html', { lesson: S.stage + 1, v: 'V1' });
      else U.toast(`درس ${fa(S.stage + 1)} هنوز در پایگاه درس‌ها نیست.`);
    }
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#screen')) return;
    const a = e.target.closest('[data-action]');
    if (a) { ACTIONS[a.dataset.action]?.(); return; }
    const row = e.target.closest('[data-row]');
    if (row) {
      const k = Number(row.dataset.row);
      const open = !S.open.has(k);
      open ? S.open.add(k) : S.open.delete(k);
      row.setAttribute('aria-expanded', String(open));
      const d = $(`ans-${k}`);
      d.hidden = !open;
      d.classList.toggle('enter', open);
    }
  });
  el.exit.addEventListener('click', ACTIONS.path);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !U.sheetOpen()) ACTIONS.path(); });

  /* ---------- Preview panel ---------- */
  function syncURL() {
    if (U.EMBED) return;
    const p = new URLSearchParams({ lesson: String(S.stage) });
    if (S.source === 'sample') { p.set('v', S.variant || 'V1'); if (S.state) p.set('s', S.state); }
    else if (S.attempt) p.set('attempt', S.attempt.id);
    p.set('theme', U.theme());
    history.replaceState(null, '', `?${p}`);
  }
  function code() {
    if (S.phase === 'loading') return 'S9';
    if (S.phase === 'error') return 'S10';
    if (U.sheetOpen()) return 'S6';
    return S.state || '–';
  }
  function syncPreview() {
    if (U.EMBED) return;
    const shown = S.attempt?.standing?.variant || S.variant;
    el.pvVariant.querySelectorAll('input').forEach((i) => { i.checked = i.value === shown; });
    el.pvTheme.querySelectorAll('input').forEach((i) => { i.checked = i.value === U.theme(); });
    const c = code();
    el.pvStates.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.state === c)));
    const src = { attempt: 'your attempt', latest: 'your latest attempt', sample: 'sample' }[S.source] || '';
    el.pvCurrent.textContent = `${shown || '–'} · ${c}${src ? ` · ${src}` : ''}`;
    syncURL();
  }
  function buildPreview() {
    el.pvVariant.addEventListener('change', (e) => {
      S.variant = e.target.value; S.state = null; S.open = new Set();
      U.closeSheet(null, true);
      load();
    });
    el.pvStates.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-state]');
      if (!b) return;
      S.state = b.dataset.state; S.open = new Set();
      if (['S1', 'S2', 'S3'].includes(S.state)) S.variant = null;
      U.closeSheet(null, true);
      load();
    });
    el.pvTheme.addEventListener('change', (e) => { U.setTheme(e.target.value); syncPreview(); });
  }

  /* ---------- Boot ---------- */
  U.boot();
  if (!U.EMBED) buildPreview();
  load();
})();
