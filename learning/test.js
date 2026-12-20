/*
 * Gramma — the stage test (spec 1-MD/Gramma-02-Assessment.pdf).
 *
 * One question per screen, four English options, one right answer. The choice can change until
 * "Next"; there is no going back. No timer and no score on screen: time is kept quietly, and the
 * right answers are shown only on the results page. Leaving the test uses up an attempt.
 *
 * URL: test.html?lesson=<stage>  v=V1..V4  s=S1..S10  theme=light|dark  embed=1
 *   v without a value is worked out from this browser's attempts: none → V1, last one failed → V3,
 *   passed before → V4. V3 and V4 asked for in the preview add a sample earlier attempt (not saved).
 */
(function () {
  'use strict';

  const DB = window.GrammaDB, X = window.GrammaExam, U = window.GrammaShell;
  const { $, fa, esc } = U;
  const el = {
    title: $('lesson-title'), level: $('lesson-level'), count: $('count'), exit: $('btn-exit'),
    segments: $('segments'), body: $('body'), foot: $('foot'),
    pvVariant: $('pv-variant'), pvStates: $('pv-states'), pvUncertain: $('pv-uncertain'),
    pvTheme: $('pv-theme'), pvReset: $('pv-reset'), pvCurrent: $('pv-current')
  };

  const ANSWER_MS = 320;      // "submitting the answer" (S5): the server would store each answer
  const HAND_IN_MS = 1100;    // "handing in" (S7)

  const VARIANTS = ['V1', 'V2', 'V3', 'V4'];
  const S = {
    stage: Math.max(1, Number(U.params.get('lesson')) || 1),
    variant: VARIANTS.includes(U.params.get('v')) ? U.params.get('v') : null,
    test: null,
    past: [],          // earlier attempts (and a sample one in the preview)
    attempt: null,
    i: 0,              // current question
    choice: null,      // option key (A–D in the bank), not the letter on screen
    phase: 'loading',  // loading | error | question | answering | handing | uncertain | exited
    offline: false,
    frozen: false,     // a preview state: no timers run
    uncertainNext: false,
    shownAt: 0,
    draw: false
  };

  const q = () => S.test.bank.find((b) => b.id === S.attempt.items[S.i].id);
  const item = () => S.attempt.items[S.i];
  const total = () => S.attempt?.items.length || S.test?.assessment.size || 4;
  const last = () => S.i === total() - 1;

  /* ---------- Attempts ---------- */
  const stored = () => (U.EMBED ? [] : X.attempts(S.stage));
  function variantFromHistory(list) {
    const done = list.filter((a) => a.result);
    if (!done.length) return 'V1';
    return done.some((a) => a.result.passed) ? 'V4' : 'V3';
  }
  // A finished earlier attempt for the preview's V3 / V4, from yesterday, so today's count is untouched.
  function sampleEarlier(passed) {
    const items = X.pick(S.test, []);
    const keyOf = (id) => S.test.bank.find((b) => b.id === id).answerKey;
    items.forEach((it, k) => { it.choice = passed ? (k === 2 ? 'A' : keyOf(it.id)) : (k % 2 ? keyOf(it.id) : wrongKey(it.id)); });
    const a = { id: 'sample', sample: true, at: Date.now() - 864e5, day: X.dayKey(new Date(Date.now() - 864e5)), items, ms: 52000 };
    a.result = X.grade(S.test, a, []);
    return a;
  }
  function wrongKey(id) {
    const b = S.test.bank.find((x) => x.id === id);
    return X.LETTERS.find((k) => k !== b.answerKey);
  }

  function start() {
    const real = stored();
    S.variant = S.variant || variantFromHistory(real);
    S.past = real.slice();
    const has = (passed) => real.some((a) => a.result && a.result.passed === passed);
    if (S.variant === 'V3' && !has(false)) S.past.push(sampleEarlier(false));
    if (S.variant === 'V4' && !has(true)) S.past.push(sampleEarlier(true));
    const now = new Date();
    S.attempt = {
      id: now.getTime().toString(36),
      stage: S.stage,
      at: now.getTime(),
      day: X.dayKey(now),
      variant: S.variant,
      items: X.pick(S.test, S.past),
      ms: 0,
      result: null           // stays null if the learner leaves: the attempt still counts
    };
    if (!U.EMBED) X.save(S.stage, S.attempt);
    S.i = 0; S.choice = null; S.phase = 'question'; S.draw = true;
    S.shownAt = performance.now();
  }

  async function load() {
    S.phase = 'loading';
    render();
    try {
      S.test = await DB.test(S.stage);
    } catch {
      S.phase = 'error';
      render();
      return false;
    }
    return true;
  }

  /* ---------- Rendering ---------- */
  function stateCode() {
    if (!U.EMBED && U.sheetOpen()) return 'S8';
    if (S.phase === 'loading') return 'S1';
    if (S.phase === 'error') return 'S2';
    if (S.phase === 'uncertain') return 'S10';
    if (S.phase === 'handing') return 'S7';
    if (S.phase === 'exited') return 'S8';
    if (S.offline) return 'S9';
    if (S.phase === 'answering') return 'S5';
    if (last()) return 'S6';
    return S.choice ? 'S4' : 'S3';
  }

  function header() {
    el.title.textContent = S.test ? S.test.title : '';
    el.level.textContent = `Test ${S.stage}`;
    const asking = S.attempt && ['question', 'answering', 'handing'].includes(S.phase);
    el.count.innerHTML = asking ? `${fa(S.i + 1)} از ${fa(total())}` : '';
    el.count.setAttribute('aria-label', asking ? `سؤال ${fa(S.i + 1)} از ${fa(total())}` : '');

    // Progress: answered questions in graphite, the current one in the pen. Not tappable.
    const n = total();
    const on = asking ? S.i : -1;
    el.segments.innerHTML = Array.from({ length: n }, (_, k) =>
      `<span class="${k < on ? 'is-done' : k === on ? 'is-current' : ''}"></span>`).join('');
    el.segments.toggleAttribute('data-quiet', !asking);
    el.segments.classList.toggle('draw', S.draw && asking);
    el.segments.setAttribute('aria-valuemax', String(n));
    el.segments.setAttribute('aria-valuenow', String(Math.max(1, on + 1)));
    el.segments.setAttribute('aria-valuetext', asking ? `سؤال ${fa(S.i + 1)} از ${fa(n)}` : 'آزمون');
  }

  // The sentence with its blank: empty, or the chosen word written in with the pen.
  function promptHTML(Q) {
    if (!Q.prompt) return '';
    let line;
    if (Q.prompt.includes('___')) {
      const [a, b] = Q.prompt.split('___');
      const word = S.choice ? Q.options[S.choice] : '';
      const blank = word
        ? `<span class="blank is-filled">${esc(word)}</span>`
        : '<span class="blank">\u2003\u2003\u2003<span class="sr-only">blank</span></span>';
      line = `${esc(a)}${blank}${esc(b)}`;
    } else {
      // Word-order questions: the words as given, apart.
      line = Q.prompt.split('/').map((w) => `<span class="word">${esc(w.trim())}</span>`).join('<span class="slash" aria-hidden="true">/</span>');
    }
    return `<div class="page q-page"><div class="entry"><div class="margin" aria-hidden="true"></div>
      <div class="lines"><p class="en q-prompt" id="q-prompt" lang="en" dir="ltr">${line}</p></div></div></div>`;
  }

  function questionHTML() {
    const Q = q(), it = item();
    const busy = S.phase !== 'question';
    const options = it.order.map((key, k) => `
      <label class="opt">
        <input type="radio" name="answer" value="${key}"${S.choice === key ? ' checked' : ''}${busy ? ' disabled' : ''}>
        <span class="opt-letter" aria-hidden="true">${X.LETTERS[k]}${U.RING}</span>
        <span class="opt-text" lang="en" dir="ltr">${esc(Q.options[key])}</span>
      </label>`).join('');
    return `<div class="q${S.draw ? ' enter-next' : ''}">
      <p class="q-instruction${Q.prompt ? '' : ' is-task'}" id="q-instruction" lang="en" dir="ltr">${esc(Q.instruction)}</p>
      ${promptHTML(Q)}
      <fieldset class="options" aria-labelledby="q-instruction${Q.prompt ? ' q-prompt' : ''}">
        ${options}
      </fieldset>
    </div>`;
  }

  function notice({ mark, tone, title, text }) {
    return `<div class="notice enter">
      <div class="notice-mark${tone ? ` notice-mark-${tone}` : ''}" aria-hidden="true">${mark}</div>
      <h2 class="notice-title">${title}</h2>
      <p class="notice-text">${text}</p>
    </div>`;
  }

  const skeleton = () => `<div class="skeleton q-skeleton" aria-hidden="true">
      <div class="sk sk-line"></div>
      <div class="page sk-page"><div class="sk sk-en"></div></div>
      <div class="sk-options">${'<div class="sk sk-opt"></div>'.repeat(4)}</div>
    </div><p class="sr-only">در حال بارگذاری آزمون</p>`;

  const btn = (action, label, kind = 'btn-primary', extra = '') =>
    `<button class="btn ${kind}" type="button" data-action="${action}"${extra}>${label}</button>`;

  function body() {
    switch (S.phase) {
      case 'loading': return skeleton();
      case 'error': return notice({ mark: U.TICK.wrong, tone: 'wrong', title: 'آزمون بارگذاری نشد',
        text: 'اینترنتت رو بررسی کن و دوباره امتحان کن. تا آزمون شروع نشه، تلاشی حساب نمی‌شه.' });
      case 'uncertain': return notice({ mark: '<span class="notice-q" aria-hidden="true">؟</span>', title: 'معلوم نیست آزمون ثبت شد',
        text: 'جواب سرور نرسید. شاید آزمونت ثبت شده باشه؛ قبل از هر کاری وضعیتش رو بررسی کن تا یک تلاش دیگه حساب نشه.' });
      case 'exited': return notice({ mark: U.TICK.wrong, tone: 'wrong', title: 'از آزمون خارج شدی',
        text: `این تلاش حساب شد. دفعهٔ بعد آزمون از سؤال اول شروع می‌شه. در اپ: برمی‌گردی به ${S.variant === 'V2' ? 'آموزش' : 'مسیر'} مرحلهٔ ${fa(S.stage)}.` });
      default: return questionHTML();
    }
  }

  function foot() {
    switch (S.phase) {
      case 'loading': return btn('next', 'بعدی', 'btn-primary', ' disabled');
      case 'error': return btn('reload', 'تلاش دوباره') + btn('stage', 'بازگشت به مرحله', 'btn-text');
      case 'uncertain': return btn('check', 'بررسی وضعیت');
      case 'exited': return btn('restart', 'شروع دوباره') + btn('lesson', 'مرور آموزش', 'btn-text');
      case 'handing': return btn('next', 'در حال ثبت آزمون…', 'btn-primary', ' aria-busy="true"');
      case 'answering': return btn('next', 'بعدی', 'btn-primary', ' aria-busy="true"');
    }
    const offline = S.offline
      ? `<p class="foot-error" role="status">${U.TICK.wrong}<span>اتصال قطع شده. زمان همچنان محاسبه می‌شه.</span></p>` : '';
    return offline + btn('next', last() ? 'پایان آزمون' : 'بعدی', 'btn-primary', S.choice ? '' : ' disabled');
  }

  function render() {
    header();
    el.body.innerHTML = body();
    el.foot.innerHTML = foot();
    S.draw = false;
    syncPreview();
  }

  // Choosing only changes the blank and the button, so the rest of the screen stays still.
  function renderChoice() {
    const Q = q();
    const old = el.body.querySelector('.q-page');
    if (old) old.outerHTML = promptHTML(Q);
    el.foot.innerHTML = foot();
    syncPreview();
  }

  /* ---------- Actions ---------- */
  function choose(key) {
    if (S.phase !== 'question') return;
    S.choice = key;
    renderChoice();
  }

  function next() {
    if (S.phase !== 'question' || !S.choice) return;
    if (S.offline) { U.toast('هنوز به اینترنت وصل نیستی. پاسخت سر جاشه.'); return; }
    const it = item();
    it.choice = S.choice;
    it.ms = Math.round(performance.now() - S.shownAt);
    if (last()) { handIn(); return; }
    S.phase = 'answering';
    render();
    setTimeout(() => {
      S.i++; S.choice = null; S.phase = 'question'; S.draw = true;
      render();
      S.shownAt = performance.now();
      U.announce(`سؤال ${fa(S.i + 1)} از ${fa(total())}`);
      el.body.scrollTop = 0;
      el.body.focus({ preventScroll: true });
    }, ANSWER_MS);
  }

  function handIn() {
    S.phase = 'handing';
    render();
    U.announce('در حال ثبت آزمون');
    setTimeout(() => {
      const a = S.attempt;
      a.ms = a.items.reduce((sum, it) => sum + (it.ms || 0), 0);
      const before = S.past.filter((p) => p.id !== a.id);
      a.result = X.grade(S.test, a, before);
      a.standing = X.standing(a.result, before);
      if (!U.EMBED) X.save(S.stage, a);
      if (S.uncertainNext) { S.uncertainNext = false; el.pvUncertain.checked = false; S.phase = 'uncertain'; render(); return; }
      openResults(a.id);
    }, HAND_IN_MS);
  }

  function openResults(id) {
    if (U.EMBED) return;
    location.href = U.href('results.html', { lesson: S.stage, attempt: id });
  }

  async function exit() {
    if (!['question', 'answering'].includes(S.phase)) {
      U.toast(`در اپ: برمی‌گردی به مرحلهٔ ${fa(S.stage)}.`);
      return;
    }
    syncPreview(true);
    const id = await U.sheet({
      title: 'از آزمون خارج می‌شی؟',
      body: '<p class="sheet-text">اگه خارج بشی، یک تلاش حساب می‌شه و دفعهٔ بعد از اول شروع می‌کنی.</p>',
      actions: [{ id: 'stay', label: 'ادامهٔ آزمون' }, { id: 'leave', label: 'خروج', kind: 'btn-quiet' }]
    });
    if (id === 'leave') { S.phase = 'exited'; render(); el.body.focus({ preventScroll: true }); }
    else syncPreview();
  }

  const ACTIONS = {
    next,
    reload: async () => { if (await load()) { start(); render(); } },
    stage: () => U.toast(`در اپ: برمی‌گردی به مرحلهٔ ${fa(S.stage)}.`),
    lesson: () => { if (!U.EMBED) location.href = U.href('index.html', { lesson: S.stage, v: 'V3' }); },
    restart: () => { S.variant = null; start(); render(); el.body.focus({ preventScroll: true }); },
    check: () => {
      S.phase = 'handing'; render();
      setTimeout(() => openResults(S.attempt.id), 700);
    }
  };

  el.body.addEventListener('change', (e) => {
    if (e.target.name === 'answer') choose(e.target.value);
  });
  el.foot.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-action]');
    if (!b || b.disabled || b.getAttribute('aria-busy') === 'true') return;
    ACTIONS[b.dataset.action]?.();
    if (!el.foot.contains(document.activeElement) && document.activeElement === document.body) {
      (el.foot.querySelector('.btn-primary:not(:disabled)') || el.body).focus({ preventScroll: true });
    }
  });
  el.exit.addEventListener('click', exit);

  // Keys: A–D (or 1–4) pick the option in that place; Enter goes on once something is picked.
  document.addEventListener('keydown', (e) => {
    if (U.sheetOpen() || (e.target instanceof Element && e.target.closest('.preview, select'))) return;
    if (e.key === 'Escape') { exit(); return; }
    if (S.phase !== 'question' || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = 'abcd'.indexOf(e.key.toLowerCase()) + 1 || '1234'.indexOf(e.key) + 1;
    if (k) {
      const input = el.body.querySelectorAll('input[name="answer"]')[k - 1];
      if (input) { input.checked = true; input.focus({ preventScroll: true }); choose(input.value); }
    } else if (e.key === 'Enter' && S.choice && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      next();
    }
  });

  window.addEventListener('offline', () => { if (S.attempt && !S.offline) { S.offline = true; if (S.phase === 'question') el.foot.innerHTML = foot(); syncPreview(); } });
  window.addEventListener('online', () => { if (S.offline) { S.offline = false; if (S.phase === 'question') el.foot.innerHTML = foot(); U.toast('اتصال برگشت.'); syncPreview(); } });

  /* ---------- Preview panel ---------- */
  function applyState(code) {
    U.closeSheet(null, true);
    S.offline = false;
    if (code === 'S1') { S.phase = 'loading'; S.frozen = true; render(); return; }
    if (code === 'S2') { S.phase = 'error'; render(); return; }
    if (!S.attempt) start();
    S.phase = 'question'; S.choice = null; S.i = 0;
    if (code === 'S4') S.choice = item().order[1];
    if (code === 'S5') { S.choice = item().order[1]; render(); S.phase = 'answering'; }
    if (code === 'S6') S.i = total() - 1;
    if (code === 'S7') { S.i = total() - 1; S.choice = item().order[0]; render(); S.phase = 'handing'; }
    if (code === 'S9') { S.offline = true; S.choice = item().order[2]; }
    if (code === 'S10') S.phase = 'uncertain';
    render();
    if (code === 'S8') exit();
  }

  function syncURL(code) {
    if (U.EMBED) return;
    const p = new URLSearchParams({ lesson: String(S.stage) });
    if (S.variant) p.set('v', S.variant);
    p.set('s', code);
    p.set('theme', U.theme());
    history.replaceState(null, '', `?${p}`);
  }

  function syncPreview(sheet) {
    if (U.EMBED) return;
    const code = sheet ? 'S8' : stateCode();
    el.pvVariant.querySelectorAll('input').forEach((i) => { i.checked = i.value === S.variant; });
    el.pvTheme.querySelectorAll('input').forEach((i) => { i.checked = i.value === U.theme(); });
    el.pvStates.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.state === code)));
    const done = stored().filter((a) => a.result).length, all = stored().length;
    el.pvCurrent.textContent = `${S.variant || '–'} · ${code} · question ${S.attempt ? S.i + 1 : '–'}/${total()} · attempts here ${all} (${done} finished)`;
    syncURL(code);
  }

  function buildPreview() {
    el.pvVariant.addEventListener('change', (e) => {
      S.variant = e.target.value;
      if (S.test) { start(); render(); }
    });
    el.pvStates.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-state]');
      if (b && S.test) applyState(b.dataset.state);
    });
    el.pvUncertain.addEventListener('change', () => { S.uncertainNext = el.pvUncertain.checked; });
    el.pvTheme.addEventListener('change', (e) => { U.setTheme(e.target.value); syncPreview(); });
    el.pvReset.addEventListener('click', () => {
      try { localStorage.removeItem(`gramma:attempts:${S.stage}`); } catch { /* nothing stored */ }
      S.variant = null;
      if (S.test) { start(); render(); }
      U.toast('تلاش‌های این آزمون پاک شد. از تلاش اول شروع می‌کنی.');
    });
  }

  /* ---------- Boot ---------- */
  U.boot();
  if (!U.EMBED) buildPreview();
  const want = U.params.get('s');
  if (want === 'S1') { S.frozen = true; render(); }
  else load().then((ok) => {
    if (!ok) return;
    if (want && want !== 'S3') { applyState(want); return; }
    start();
    render();
    el.body.focus({ preventScroll: true });
  });
})();
