/*
 * Gramma — learning slides page.
 * Behaviour follows 1-MD/Gramma-01-Learning-Slides.pdf:
 *   entry routes  V1 start, V2 continue, V3 review, V4 from results
 *   page states   S1 first, S2 middle, S3 last, S4 submitting, S5 completed,
 *                 S6 loading, S7 error (load or submit), S8 offline, S9 access expired
 * Destinations outside this page (test, level, results, purchase) are shown as
 * "در اپ: …" notes, because those pages are not built yet.
 *
 * Direction: the Figma MVP fills the progress bar left to right and puts Next on the right,
 * so forward is to the right everywhere: Next, ArrowRight, swipe left, new slide enters from the right.
 *
 * The learning stage is read-only: slides explain, they never ask. Checking happens in the
 * test that follows each learning stage, so no slide takes an answer.
 *
 * Lessons are real data from the lesson database (db/ → data/, read through db.js).
 * A lesson is split into slides at each heading; see db/README.md for the format.
 *
 * URL parameters (deep links, used by gallery.html):
 *   lesson=<stage>  v=V1..V4  s=S1..S9|S7b  slide=<1-based>  theme=light|dark  embed=1
 */
(function () {
  'use strict';

  const DB = window.GrammaDB;
  const SUBMIT_MS = 1200;

  const $ = (id) => document.getElementById(id);
  const el = {
    root: document.documentElement,
    level: $('lesson-level'), title: $('lesson-title'),
    exit: $('btn-exit'), save: $('btn-save'),
    segments: $('segments'), body: $('lesson-body'), foot: $('lesson-foot'),
    toast: $('toast'),
    pvLesson: $('pv-lesson'), pvVariant: $('pv-variant'), pvStates: $('pv-states'),
    pvFail: $('pv-fail-submit'), pvTheme: $('pv-theme'), pvCurrent: $('pv-current'),
    announce: $('announce')
  };

  const params = new URLSearchParams(location.search);
  const EMBED = params.get('embed') === '1';
  if (EMBED) el.root.setAttribute('data-embed', '');

  /* ---------- Helpers ---------- */
  const fa = (n) => Number(n).toLocaleString('fa-IR', { useGrouping: false });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Persian text with English words in it ("با I به شکل am"): each English run is isolated,
  // so it keeps its own direction and font and never drags the Persian punctuation around it.
  const LATIN = /([A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*)/;
  const faText = (s) => String(s).split(LATIN)
    .map((part, i) => (i % 2 ? `<bdi lang="en">${esc(part)}</bdi>` : esc(part))).join('');
  // The highlight gets the teacher's mark (the build checks it is in the sentence): the orange pen for the
  // point of the rule, green for a correct form, the red wave for a mistake.
  const MARK_CLASS = { right: 'ok', wrong: 'err' };
  function highlighted(sentence, hl, mark) {
    const i = hl ? sentence.indexOf(hl) : -1;
    if (i < 0) return esc(sentence);
    const tag = mark === 'wrong' ? 'span' : 'strong';
    return `${esc(sentence.slice(0, i))}<${tag} class="${MARK_CLASS[mark] || 'key'}">${esc(hl)}</${tag}>${esc(sentence.slice(i + hl.length))}`;
  }
  const store = {
    get(k) { if (EMBED) return null; try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { if (EMBED) return; try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- State ---------- */
  const stageParam = Number(params.get('lesson'));
  const S = {
    stage: Number.isInteger(stageParam) && stageParam > 0 ? stageParam : 1,
    lesson: null,        // the loaded lesson; null until its file arrives
    variant: /^V[1-4]$/.test(params.get('v')) ? params.get('v') : 'V1',
    slide: 0,
    phase: 'loading',    // slides | submitting | submitError | done | loading | loadError | offline | expired
    frozen: false,       // a state picked for review stays put (no timers)
    resume: 'load',      // what "تلاش دوباره" restores after S8: 'load' | 'slide' | 'submit'
    failNextSubmit: false,
    bookmarked: false
  };
  let timer = 0;
  let lastSlide = null;
  let index = [];        // every lesson's row, for the preview list and prefetching the next lesson

  const total = () => (S.lesson ? S.lesson.slides.length : 0);
  const isLast = () => S.slide === total() - 1;
  const isReview = () => S.variant === 'V3' || S.variant === 'V4';
  const gated = () => S.lesson && !S.lesson.free;
  const stageText = () => `مرحله ${fa(S.stage)}`;     // the stage page the learner returns to
  const lessonText = () => `درس ${fa(S.stage)}`;

  function entrySlide() {
    if (S.variant === 'V2') {
      const saved = Number(store.get(`gramma:pos:${S.stage}`));
      if (Number.isInteger(saved) && saved > 0 && saved < total()) return saved;
    }
    return 0;                                    // V1, V3, V4 (from results: slide= in the URL opens the related slide)
  }

  function enter() {
    clearTimeout(timer);
    S.slide = entrySlide();
    S.phase = 'slides';
    S.frozen = false;
    S.bookmarked = store.get(`gramma:bm:${S.stage}`) === '1';
    lastSlide = null;
  }

  // Loads the lesson for S.stage. On failure the page shows the load error (or offline) state.
  async function load() {
    clearTimeout(timer);
    S.phase = 'loading';
    if (S.lesson?.stage !== S.stage) S.lesson = null;
    render();
    try {
      S.lesson = await DB.lesson(S.stage);
    } catch {
      S.phase = navigator.onLine ? 'loadError' : 'offline';
      S.resume = 'load';
      render();
      return false;
    }
    if (!EMBED && index.some((l) => l.stage === S.stage + 1)) DB.prefetch(S.stage + 1);
    return true;
  }

  /* Review states from the preview panel / URL */
  function applyState(code) {
    clearTimeout(timer);
    S.frozen = true;
    lastSlide = null;
    const last = total() - 1;
    switch (code) {
      case 'S1': S.phase = 'slides'; S.slide = 0; S.frozen = false; break;
      case 'S2': S.phase = 'slides'; S.slide = Math.min(1, last); S.frozen = false; break;
      case 'S3': S.phase = 'slides'; S.slide = last; S.frozen = false; break;
      case 'S4': S.phase = 'submitting'; S.slide = last; break;
      case 'S5': S.phase = 'done'; S.slide = last; break;
      case 'S6': S.phase = 'loading'; break;
      case 'S7': S.phase = 'loadError'; break;
      case 'S7b': S.phase = 'submitError'; S.slide = last; break;
      case 'S8': S.phase = 'offline'; S.resume = 'slide'; break;
      case 'S9': S.phase = 'expired'; break;
    }
  }

  function stateCode() {
    switch (S.phase) {
      case 'slides': return S.slide === 0 ? 'S1' : isLast() ? 'S3' : 'S2';
      case 'submitting': return 'S4';
      case 'done': return 'S5';
      case 'loading': return 'S6';
      case 'loadError': return 'S7';
      case 'submitError': return 'S7b';
      case 'offline': return 'S8';
      case 'expired': return 'S9';
    }
  }

  function stateAllowed(code) {
    if (!S.lesson) return false;                                 // nothing to show until the lesson has loaded
    if (code === 'S2') return total() > 2;                       // PDF: no middle state in a 2-slide lesson
    if (['S4', 'S5', 'S7b'].includes(code)) return !isReview();  // review routes never submit
    if (code === 'S9') return gated();                           // only lessons that are not free
    return true;
  }

  /* ---------- Render ---------- */
  function render() {
    const L = S.lesson;
    el.level.textContent = `Lesson ${S.stage}`;
    el.title.textContent = L ? L.title : '';          // empty while loading: drawn as a skeleton bar
    document.title = L ? `${L.title} · Gramma` : 'Gramma';

    const navLocked = !L || ['loading', 'loadError', 'expired'].includes(S.phase);
    el.save.disabled = navLocked;
    el.save.setAttribute('aria-pressed', String(S.bookmarked));
    el.save.setAttribute('aria-label', S.bookmarked ? 'حذف این درس از ذخیره‌ها' : 'ذخیره این درس');

    renderSegments();
    renderBody();
    renderFoot();
    syncPreview();
    updateEdge();
  }

  // A hairline above the buttons only while lesson text continues under them,
  // and one under the progress only while text has scrolled up behind it.
  function updateEdge() {
    const b = el.body;
    el.foot.toggleAttribute('data-edge', b.scrollHeight - b.scrollTop - b.clientHeight > 1);
    el.segments.toggleAttribute('data-edge', b.scrollTop > 1);
  }

  function renderSegments() {
    const n = total() || 1;                      // before the lesson arrives: one quiet track
    const quiet = !S.lesson || ['loading', 'loadError', 'expired'].includes(S.phase);
    const allDone = S.phase === 'done';
    let html = '';
    for (let i = 0; i < n; i++) {
      const cls = allDone || i < S.slide ? 'is-done' : i === S.slide ? 'is-current' : '';
      html += `<span class="${cls}"></span>`;
    }
    el.segments.innerHTML = html;
    el.segments.toggleAttribute('data-quiet', quiet);
    // The current line draws itself on arrival and on moving forward; not when going back or re-rendering.
    // (renderBody updates lastSlide after this runs.)
    el.segments.classList.toggle('draw', S.phase === 'slides' && (lastSlide === null || S.slide > lastSlide));
    el.segments.setAttribute('aria-valuemax', n);
    el.segments.setAttribute('aria-valuenow', allDone ? n : S.slide + 1);
    el.segments.setAttribute('aria-valuetext',
      quiet ? 'در حال آماده‌سازی' : allDone ? 'همه اسلایدها دیده شد' : `اسلاید ${fa(S.slide + 1)} از ${fa(n)}`);
  }

  // A slide is its lesson blocks in order. Story lines (context) and examples are written on the
  // notebook page; explanations and the rule sit on the paper around it.
  // Reading path: every element starts where the eye stopped. Persian ends at the left, so the
  // English sentence starts at the left (after the margin); the English ends at the right, so its
  // translation starts at the right.
  const ON_PAGE = { context: true, example: true };

  // Margin: a tick or a cross for marked examples, in the same colour as the line under the words.
  const TICK = {
    right: '<svg class="tick" width="22" height="22" viewBox="0 0 21 21" role="img" aria-label="جملهٔ درست"><use href="#i-right"/></svg>',
    wrong: '<svg class="tick" width="22" height="22" viewBox="0 0 21 21" role="img" aria-label="جملهٔ نادرست"><use href="#i-wrong"/></svg>'
  };

  function entryHTML(inner, mark) {
    return `<div class="entry${mark ? ` is-${mark}` : ''}"><div class="margin">${TICK[mark] || ''}</div><div class="lines">${inner}</div></div>`;
  }

  function blockHTML(b) {
    switch (b.type) {
      case 'context': return entryHTML(`<p class="ctx">${faText(b.text)}</p>`);
      case 'example': return entryHTML(
        `<p class="en" lang="en" dir="ltr">${highlighted(b.example, b.highlight, b.mark)}</p>` +
        (b.translation ? `<p class="gloss">${faText(b.translation)}</p>` : ''), b.mark);
      case 'rule': return `<p class="rule-box">${faText(b.text)}</p>`;
      default: return `<p class="rule-text">${faText(b.text)}</p>`;          // explanation
    }
  }

  function slideHTML(slide) {
    const groups = [];
    for (const b of slide.blocks) {
      const page = !!ON_PAGE[b.type];
      let g = groups[groups.length - 1];
      if (!g || g.page !== page) groups.push(g = { page, html: [] });
      g.html.push(blockHTML(b));
    }
    // The slide title opens the first paper group, or stands on its own above a page.
    const title = `<h2 class="rule-title">${faText(slide.title)}</h2>`;
    if (groups[0] && !groups[0].page) groups[0].html.unshift(title);
    else groups.unshift({ page: false, html: [title] });
    return groups.map((g) => `<div class="${g.page ? 'page' : 'rule'}">${g.html.join('')}</div>`).join('');
  }

  function notice({ mark, flare, tone, title, text, extra = '' }) {
    return `<div class="notice">
      <div class="notice-mark${flare ? ' notice-mark-flare' : ''}${tone ? ` notice-mark-${tone}` : ''}" aria-hidden="true">${mark}</div>
      <h2 class="notice-title">${title}</h2>
      <p class="notice-text">${text}</p>
      ${extra}
    </div>`;
  }

  const ICON = {
    right: '<svg width="24" height="24" viewBox="0 0 21 21"><use href="#i-right"/></svg>',
    wrong: '<svg width="24" height="24" viewBox="0 0 21 21"><use href="#i-wrong"/></svg>',
    offline: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h.01M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2-1.4M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11.2 5M3 3l18 18"/></svg>',
    lock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>'
  };

  function renderBody() {
    const L = S.lesson;
    let html;
    let animate = '';

    switch (S.phase) {
      case 'slides':
      case 'submitting':
      case 'submitError': {
        html = `<article class="slide" aria-roledescription="اسلاید" aria-label="اسلاید ${fa(S.slide + 1)} از ${fa(total())}">${slideHTML(L.slides[S.slide])}</article>`;
        if (lastSlide !== null && lastSlide !== S.slide && !reduceMotion()) {
          animate = S.slide > lastSlide ? 'enter-next' : 'enter-prev';
        }
        // The teacher marks the page when a slide arrives, not when the same slide re-renders.
        if (lastSlide !== S.slide) html = html.replace('class="slide"', 'class="slide draw"');
        lastSlide = S.slide;
        break;
      }
      case 'done':
        html = notice({
          mark: ICON.right, flare: true,
          title: 'آموزش تکمیل شد',
          text: `${fa(total())} اسلاید این درس رو دیدی. مرحله بعد فقط با قبولی در آزمون باز می‌شه.`
        });
        break;
      case 'loading':
        html = `<div class="skeleton" aria-hidden="true">
            <div class="sk-rule"><div class="sk sk-title"></div><div class="sk sk-line"></div></div>
            <div class="page sk-page"><div class="sk sk-fa"></div><div class="sk sk-en"></div><div class="sk sk-fa sk-short"></div><div class="sk sk-en sk-short"></div></div>
          </div><p class="sr-only" role="status">آموزش در حال بارگذاری است.</p>`;
        break;
      case 'loadError':
        html = notice({
          mark: ICON.wrong, tone: 'wrong',
          title: 'آموزش بارگذاری نشد',
          text: 'دلیلش مشخص نیست. دوباره امتحان کن، یا از آموزش خارج شو و بعداً برگرد.'
        });
        break;
      case 'offline':
        html = notice({
          mark: ICON.offline,
          title: 'اتصال اینترنت قطع شد',
          text: S.resume === 'submit'
            ? 'پایان آموزش هنوز ثبت نشده. وقتی وصل شدی، «تلاش دوباره» رو بزن تا همون ثبت انجام بشه.'
            : S.resume === 'load' || !L
              ? 'درس بارگذاری نشد. وقتی وصل شدی، «تلاش دوباره» رو بزن.'
              : `جات حفظ شده: اسلاید ${fa(S.slide + 1)} از ${fa(total())}. وقتی وصل شدی، «تلاش دوباره» رو بزن.`
        });
        break;
      case 'expired':
        html = notice({
          mark: ICON.lock,
          title: 'اشتراکت تموم شده',
          text: 'این درس فقط با اشتراک فعال باز می‌شه. سوابقت حفظ شده.'
        });
        break;
    }

    el.body.innerHTML = html;
    el.body.scrollTop = 0;
    if (animate) el.body.firstElementChild.classList.add(animate);
    else if (S.phase !== 'slides' && S.phase !== 'submitting' && S.phase !== 'submitError' && !reduceMotion()) {
      el.body.querySelector('.notice')?.classList.add('enter');
    }
  }

  function btn(action, label, kind, opts = {}) {
    const attrs = [
      `type="button"`, `class="btn btn-${kind}"`, `data-action="${action}"`,
      opts.disabled ? 'disabled' : '', opts.busy ? 'aria-busy="true"' : ''
    ].join(' ');
    return `<button ${attrs}>${label}</button>`;
  }

  // Previous is a square arrow beside the primary button: always in the same place, so Next never changes width.
  const back = (disabled = false) =>
    `<button type="button" class="btn btn-back" data-action="prev" aria-label="اسلاید قبلی"${disabled ? ' disabled' : ''}><svg width="24" height="24" aria-hidden="true"><use href="#i-back"/></svg></button>`;

  function lastLabel() {
    if (S.variant === 'V3') return 'بازگشت به مرحله';
    if (S.variant === 'V4') return 'بازگشت به نتایج';
    return 'پایان آموزش';
  }

  function secondary(disabled) {
    if (S.variant === 'V3') return btn('retest', 'تکرار آزمون', 'text', { disabled });
    if (S.variant === 'V4') return isLast() ? '' : btn('results', 'بازگشت به نتایج', 'text', { disabled });
    return btn('test', 'شروع آزمون', 'text', { disabled });
  }

  // Figma order is visual left→right: previous, primary. .nav is direction:ltr.
  const nav = (prev, primary) => `<div class="nav">${prev}${primary}</div>`;

  function renderFoot() {
    let html = '';
    switch (S.phase) {
      case 'slides': {
        const prev = back(S.slide === 0);
        const primary = isLast() ? btn('finish', lastLabel(), 'primary') : btn('next', 'بعدی', 'primary');
        html = nav(prev, primary) + secondary(false);
        break;
      }
      case 'submitting':
        html = nav(back(true),
                   btn('finish', 'در حال ثبت…', 'primary', { disabled: true, busy: true })) + secondary(true);
        break;
      case 'submitError':
        html = `<p class="foot-error" role="alert"><svg width="21" height="21" aria-hidden="true"><use href="#i-wrong"/></svg>پایان آموزش ثبت نشد. لازم نیست اسلایدها رو دوباره ببینی؛ فقط «ثبت دوباره» رو بزن.</p>`
             + nav(back(), btn('submit', 'ثبت دوباره', 'primary')) + secondary(false);
        break;
      case 'done':
        html = nav(btn('level', 'بازگشت به مرحله', 'quiet'), btn('test', 'شروع آزمون', 'primary'));
        break;
      case 'loading':
        html = nav(back(true), btn('next', 'بعدی', 'primary', { disabled: true })) + secondary(true);
        break;
      case 'loadError':
        html = nav(btn('exit', 'خروج', 'quiet'), btn('reload', 'تلاش دوباره', 'primary'));
        break;
      case 'offline':
        html = nav('', btn('reconnect', 'تلاش دوباره', 'primary'));
        break;
      case 'expired':
        html = nav(btn('exit', 'بازگشت', 'quiet'), btn('renew', 'تمدید اشتراک', 'primary'));
        break;
    }
    el.foot.innerHTML = html;
  }

  /* ---------- Actions ---------- */
  let toastTimer = 0;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), 2600);
  }

  function savePosition() {
    if (S.lesson && (S.variant === 'V1' || S.variant === 'V2')) store.set(`gramma:pos:${S.stage}`, String(S.slide));
  }

  function go(delta) {
    const next = S.slide + delta;
    if (next < 0 || next >= total()) return;
    S.slide = next;
    savePosition();
    render();
    announce(`اسلاید ${fa(S.slide + 1)} از ${fa(total())}: ${S.lesson.slides[S.slide].title}`);
  }

  // Screen readers hear the new slide; the visible page already shows it.
  function announce(msg) {
    el.announce.textContent = '';
    requestAnimationFrame(() => { el.announce.textContent = msg; });
  }

  function exitTo() {
    savePosition();
    switch (S.variant) {
      case 'V2': return `در اپ: جات ذخیره شد و برمی‌گردی به ${stageText()}.`;
      case 'V4': return 'در اپ: برمی‌گردی به نتایج آزمون، روی همون پاسخ.';
      default: return `در اپ: برمی‌گردی به ${stageText()}.`;
    }
  }

  function submit() {
    clearTimeout(timer);
    S.frozen = false;
    if (!navigator.onLine) { S.phase = 'offline'; S.resume = 'submit'; render(); return; }
    S.phase = 'submitting';
    render();
    timer = setTimeout(() => {
      if (S.failNextSubmit) {
        S.failNextSubmit = false;
        el.pvFail.checked = false;
        S.phase = 'submitError';
      } else {
        S.phase = 'done';
        store.set(`gramma:done:${S.stage}`, '1');
        store.set(`gramma:pos:${S.stage}`, '0');   // finished: nothing left to continue (V2)
      }
      render();
      focusMain();
    }, SUBMIT_MS);
  }

  // "تلاش دوباره": fetch the lesson again (an already loaded lesson comes from memory) and
  // return to the same slide.
  async function reload() {
    S.frozen = false;
    const slide = S.slide;
    if (!(await load())) return;
    S.phase = 'slides';
    S.slide = Math.min(slide, total() - 1);
    lastSlide = null;
    render();
    focusMain();
  }

  function focusMain() {
    const target = el.foot.querySelector('.btn-primary:not(:disabled)') || el.body;
    target.focus({ preventScroll: true });
  }

  // The test and its results are pages of their own (test.html, results.html); the theme goes along.
  function openPage(page, extra = {}) {
    if (EMBED) { toast('در اپ: صفحهٔ بعد باز می‌شه.'); return; }
    const p = new URLSearchParams({ lesson: String(S.stage), ...extra, theme: el.root.getAttribute('data-theme') });
    location.href = `${page}?${p}`;
  }

  const ACTIONS = {
    next: () => go(1),
    prev: () => go(-1),
    finish: () => {
      if (S.variant === 'V3') toast(`در اپ: برمی‌گردی به ${stageText()}.`);
      else if (S.variant === 'V4') openPage('results.html');
      else submit();
    },
    submit,
    test: () => openPage('test.html', { v: 'V2' }),
    retest: () => openPage('test.html'),
    results: () => openPage('results.html'),
    level: () => toast(`در اپ: برمی‌گردی به ${stageText()}.`),
    exit: () => toast(exitTo()),
    reload,
    reconnect: () => {
      if (!navigator.onLine) { toast('هنوز به اینترنت وصل نیستی.'); return; }
      if (S.resume === 'submit') submit();
      else reload();
    },
    renew: () => toast('در اپ: صفحه خرید اشتراک باز می‌شه.')
  };

  el.foot.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-action]');
    if (!b || b.disabled) return;
    const action = b.dataset.action;
    ACTIONS[action]?.();
    // A re-render replaces the footer: put focus back on the same control, else the primary one.
    if (!el.foot.contains(document.activeElement)) {
      const again = el.foot.querySelector(`button[data-action="${action}"]:not(:disabled)`)
        || el.foot.querySelector('.btn-primary:not(:disabled)');
      (again || el.body).focus({ preventScroll: true });
    }
  });

  el.exit.addEventListener('click', () => toast(exitTo()));

  /* Swipe between slides (touch and pen; the mouse has the buttons and arrow keys) */
  let sx = 0, sy = 0, tracking = false;
  el.body.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    sx = e.clientX; sy = e.clientY; tracking = true;
  });
  el.body.addEventListener('pointercancel', () => { tracking = false; });   // the page scrolled instead
  el.body.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    if (S.phase !== 'slides') return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? 1 : -1);          // swipe left = next
  });

  el.body.addEventListener('scroll', updateEdge, { passive: true });
  window.addEventListener('resize', updateEdge);

  el.save.addEventListener('click', () => {
    S.bookmarked = !S.bookmarked;
    store.set(`gramma:bm:${S.stage}`, S.bookmarked ? '1' : '0');
    render();
    toast(S.bookmarked ? `${lessonText()} ذخیره شد.` : `${lessonText()} از ذخیره‌ها حذف شد.`);
  });

  document.addEventListener('keydown', (e) => {
    if (e.target instanceof Element && e.target.closest('.preview, select, input')) return;
    if (S.phase !== 'slides') { if (e.key === 'Escape') el.exit.click(); return; }
    // Forward is to the right, like the progress bar and the Next button.
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Escape') el.exit.click();
  });

  window.addEventListener('offline', () => {
    if (S.phase === 'slides') { S.phase = 'offline'; S.resume = 'slide'; render(); }
    else if (S.phase === 'submitting') { clearTimeout(timer); S.phase = 'offline'; S.resume = 'submit'; render(); }
  });
  window.addEventListener('online', () => { if (S.phase === 'offline') toast('اتصال برگشت. «تلاش دوباره» رو بزن.'); });

  /* ---------- Preview panel ---------- */
  function setTheme(t) {
    el.root.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  }

  function syncURL() {
    if (EMBED) return;
    const p = new URLSearchParams();
    p.set('lesson', String(S.stage));
    p.set('v', S.variant);
    p.set('s', stateCode());
    if (S.phase === 'slides') p.set('slide', String(S.slide + 1));
    p.set('theme', el.root.getAttribute('data-theme'));
    history.replaceState(null, '', `?${p}`);
  }

  function syncPreview() {
    if (EMBED) return;
    el.pvLesson.value = String(S.stage);
    el.pvVariant.querySelectorAll('input').forEach((i) => { i.checked = i.value === S.variant; });
    el.pvTheme.querySelectorAll('input').forEach((i) => { i.checked = i.value === el.root.getAttribute('data-theme'); });
    const code = stateCode();
    el.pvStates.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.state === code));
      b.disabled = !stateAllowed(b.dataset.state);
    });
    el.pvFail.disabled = isReview();
    el.pvCurrent.textContent = `${S.variant} · ${code.replace('b', '')} · slide ${S.phase === 'slides' ? S.slide + 1 : '–'}/${total()}`;
    syncURL();
  }

  function buildPreview() {
    // The lesson list comes from the database index; until it arrives the list holds the current lesson.
    el.pvLesson.innerHTML = `<option value="${S.stage}">Lesson ${S.stage}</option>`;
    DB.lessons().then((rows) => {
      index = rows;
      el.pvLesson.innerHTML = rows.map((l) =>
        `<option value="${l.stage}">Lesson ${l.stage}: ${esc(l.title)}، ${l.difficulty}، ${fa(l.slides)} اسلاید</option>`).join('');
      el.pvLesson.value = String(S.stage);
      if (S.lesson && rows.some((l) => l.stage === S.stage + 1)) DB.prefetch(S.stage + 1);
    }).catch(() => { /* the lesson itself still loads; only the list stays short */ });
    el.pvLesson.addEventListener('change', async () => {
      S.stage = Number(el.pvLesson.value);
      if (await load()) { enter(); render(); }
    });
    el.pvVariant.addEventListener('change', (e) => { S.variant = e.target.value; enter(); render(); });
    el.pvStates.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-state]');
      if (!b || b.disabled) return;
      applyState(b.dataset.state); render();
    });
    el.pvFail.addEventListener('change', () => { S.failNextSubmit = el.pvFail.checked; });
    el.pvTheme.addEventListener('change', (e) => { setTheme(e.target.value); syncPreview(); });
  }

  /* ---------- Phone frame fit ----------
   * The framed phone is always 390 × 844 inside; when the window is shorter it is scaled
   * as a whole (never re-laid out), so every state keeps the same screen size. */
  const device = $('device');
  function fitDevice() {
    const room = window.innerHeight - 48;                // breathing space above and below
    const need = 844 + 2 * 11;                           // screen + bezel
    device.style.setProperty('--fit', String(Math.min(1, room / need).toFixed(3)));
  }
  if (!EMBED) { fitDevice(); window.addEventListener('resize', fitDevice); }

  /* ---------- Boot ---------- */
  const themeParam = params.get('theme');
  setTheme(themeParam || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  if (!EMBED) buildPreview();
  load().then((ok) => {
    if (!ok) return;
    enter();
    const slideParam = Number(params.get('slide'));
    if (Number.isInteger(slideParam) && slideParam >= 1 && slideParam <= total()) S.slide = slideParam - 1;
    const sParam = params.get('s');
    const slideGiven = params.has('slide');
    if (sParam && /^S([1-9]|7b)$/.test(sParam) && stateAllowed(sParam)) {
      // S1–S3 are positions: an explicit slide= wins over them.
      if (!(['S1', 'S2', 'S3'].includes(sParam) && slideGiven)) applyState(sParam);
    }
    render();
  });
})();
