/*
 * Gramma · Learning slides — prototype state machine.
 * Spec: Gramma-01-Learning-Slides (entry variants V1–V4, screen states S1–S9).
 */
(() => {
  "use strict";

  const LESSONS = window.GRAMMA_LESSONS;
  const $ = (id) => document.getElementById(id);
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  const ICON_DONE = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_ALERT = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 7.5v6M12 16.8v.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/></svg>';
  const ICON_WIFI = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 3l18 18M8.5 16.5a5 5 0 017 0M5 12.6a10 10 0 0110.3-2.1M19 12.6a10 10 0 00-1.6-1.2M2 9a15 15 0 015.7-3.2M22 9a15 15 0 00-9.6-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="20" r="1.2" fill="currentColor"/></svg>';
  const ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" stroke="currentColor" stroke-width="1.8"/></svg>';

  const ENTRIES = [
    { id: "V1", name: "Start", note: "From an open stage · first slide" },
    { id: "V2", name: "Continue", note: "Half-done lesson · last seen slide" },
    { id: "V3", name: "Review", note: "Passed stage · first slide" },
    { id: "V4", name: "From results", note: "Wrong answer · related slide" }
  ];
  const STATES = [
    { id: "S1", name: "First" }, { id: "S2", name: "Middle" }, { id: "S3", name: "Last" },
    { id: "S4", name: "Submitting" }, { id: "S5", name: "Complete" }, { id: "S6", name: "Loading" },
    { id: "S7", name: "Error" }, { id: "S8", name: "Offline" }, { id: "S9", name: "Access ended" }
  ];

  const state = {
    lesson: LESSONS[1],
    entry: "V1",
    index: 0,
    phase: "ready",            // loading | ready | submitting | complete | loadError | offlineLoad | expired
    offlineBanner: false,
    submitError: false,
    hold: false,               // a forced state from the panel: no timers advance it
    lastSeen: { "polite-requests": 2, "does-not": 1, "for-since": 3 },
    saved: { "polite-requests": true },
    sim: { offline: false, fail: false, expired: false }
  };
  let timer = null;
  let direction = 0;

  /* ---------- Flow ---------- */
  const needsSub = (l) => l.stage >= 6;
  const total = () => state.lesson.slides.length;
  const isFirst = () => state.index === 0;
  const isLast = () => state.index === total() - 1;

  function startIndex() {
    const l = state.lesson;
    if (state.entry === "V2") return Math.min(state.lastSeen[l.id] ?? 0, total() - 1);
    if (state.entry === "V4") return l.relatedSlide ?? 0;
    return 0;
  }

  function open() {
    clearTimeout(timer);
    state.hold = false;
    state.submitError = false;
    direction = 0;
    if (needsSub(state.lesson) && state.sim.expired) { state.phase = "expired"; return render(); }
    state.phase = "loading";
    render();
    timer = setTimeout(() => {
      if (state.sim.offline) state.phase = "offlineLoad";
      else if (consumeFail()) state.phase = "loadError";
      else { state.phase = "ready"; state.index = startIndex(); }
      render();
    }, 650);
  }

  function consumeFail() {
    if (!state.sim.fail) return false;
    state.sim.fail = false;
    $("sim-fail").checked = false;
    return true;
  }

  function go(delta) {
    if (state.phase !== "ready") return;
    const next = state.index + delta;
    if (next < 0 || next >= total()) return;
    direction = delta;
    state.index = next;
    state.lastSeen[state.lesson.id] = next;
    render();
    $("content").scrollTop = 0;
  }

  function finish() {
    if (state.sim.offline) { state.offlineBanner = true; nudgeBanner(); return render(); }
    state.submitError = false;
    state.phase = "submitting";
    render();
    timer = setTimeout(() => {
      if (consumeFail()) { state.phase = "ready"; state.submitError = true; }
      else { state.phase = "complete"; delete state.lastSeen[state.lesson.id]; }
      render();
    }, 900);
  }

  function leave(kind) {
    const l = state.lesson;
    const stage = `مرحله ${fa(l.stage)}`;
    const dest = {
      exit:    state.entry === "V4"
        ? ["نتیجه آزمون", "برگشت به همون پاسخی که ازش اومدی. جات توی درس ذخیره شد."]
        : ["مسیر یادگیری", `برگشت به ردیف ${stage}. جات توی درس ذخیره شد.`],
      quiz:    [`آزمون ${stage}`, "یک تلاش تازه، از سؤال اول. تا وقتی آزمون واقعاً شروع نشه، تلاشی ثبت نمی‌شه."],
      retake:  [`آزمون دوباره ${stage}`, "یک آزمون کامل و مستقل. قبولی قبلیت سر جاش می‌مونه."],
      stage:   ["مسیر یادگیری", `برگشت به ردیف ${stage}.`],
      results: ["نتیجه آزمون", `برگشت به پاسخ سؤال ${fa(l.relatedQuestion)}، با همون فیلتری که داشتی.`],
      renew:   ["خرید اشتراک", "بعد از تمدید، به همین مرحله برمی‌گردی."]
    }[kind];
    if (kind === "exit" && state.phase === "ready") state.lastSeen[l.id] = state.index;
    $("sheet-title").textContent = dest[0];
    $("sheet-body").textContent = dest[1];
    $("sheet").hidden = false;
    $("btn-sheet-back").focus();
  }

  /* ---------- Render ---------- */
  function render() {
    const l = state.lesson;
    const p = state.phase;
    const ready = p === "ready" || p === "submitting";

    // Header
    // Each part is its own isolated span so the two numbers never merge into one bidi run.
    $("lesson-meta").innerHTML = `<span>مرحله ${fa(l.stage)}</span>` +
      (ready ? `<span class="meta-dot" aria-hidden="true"></span><span>${fa(state.index + 1)} از ${fa(total())}</span>` : "");
    $("lesson-title").innerHTML = p === "loading" ? '<span class="sk sk-heading"></span>' : l.title;
    const saved = !!state.saved[l.id];
    $("btn-save").setAttribute("aria-pressed", String(saved));
    $("btn-save").setAttribute("aria-label", saved ? "حذف از ذخیره‌شده‌ها" : "ذخیره مرحله");
    $("btn-save").disabled = p === "loading" || p === "expired";

    // Progress segments
    const seg = $("segments");
    seg.innerHTML = l.slides.map((_, i) =>
      `<span class="seg${ready ? (i < state.index ? " is-done" : i === state.index ? " is-current" : "") : p === "complete" ? " is-done" : ""}"></span>`).join("");
    seg.classList.toggle("is-idle", !ready && p !== "complete");
    seg.setAttribute("aria-valuemax", total());
    seg.setAttribute("aria-valuenow", state.index + 1);
    seg.setAttribute("aria-valuetext", `اسلاید ${fa(state.index + 1)} از ${fa(total())}`);

    $("offline-banner").hidden = !state.offlineBanner;
    $("inline-error").hidden = !state.submitError;

    // Content
    const c = $("content");
    c.setAttribute("aria-busy", String(p === "loading"));
    c.innerHTML = {
      loading: skeleton,
      ready: slideHTML, submitting: slideHTML,
      complete: completeHTML, loadError: errorHTML, offlineLoad: offlineHTML, expired: expiredHTML
    }[p]();
    const slide = c.querySelector(".slide");
    if (slide && direction) slide.classList.add(direction > 0 ? "enter-next" : "enter-prev");
    direction = 0;

    renderFooter();
    renderPanel();
  }

  function slideHTML() {
    const s = state.lesson.slides[state.index];
    const chip = state.entry === "V4" && state.index === state.lesson.relatedSlide
      ? `<p class="from-results">نکته مرتبط با پاسخ سؤال ${fa(state.lesson.relatedQuestion)}</p>` : "";
    const rows = s.examples.map((e, i) => {
      if (s.kind === "validation") {
        const wrong = e.verdict === "wrong";
        return `<div class="ex ${wrong ? "is-wrong" : "is-right"}">
          <span class="ex-verdict" role="img" aria-label="${wrong ? "نادرست" : "درست"}"><span class="icon icon-verdict ${wrong ? "icon-wrong" : "icon-right"}"></span></span>
          <p class="ex-sentence" lang="en">${e.text}</p></div>`;
      }
      const tone = s.kind === "labeled" ? ["", " tone-rose", " tone-third"][i] : "";
      const label = e.label ? `<span class="ex-label">${e.label}</span>` : "";
      return `<div class="ex${tone}">${label}<p class="ex-sentence" lang="en">${e.text}</p></div>`;
    }).join("");
    const tr = s.translation ? `<p class="translation">${s.translation}</p>` : "";
    const sum = s.summary ? `<div class="summary"><span class="summary-label">Summary</span><p class="summary-text">${s.summary}</p></div>` : "";
    return `<article class="slide" aria-roledescription="اسلاید" aria-label="اسلاید ${fa(state.index + 1)} از ${fa(total())}">
      ${chip}
      <div class="rule"><h3 class="rule-title">${s.rule}</h3><p class="rule-body">${s.body}</p></div>
      <div class="ex-card">${rows}${tr}</div>
      ${sum}
    </article>`;
  }

  function skeleton() {
    return `<div class="skeleton" aria-label="در حال بارگذاری آموزش">
      <span class="sk sk-title"></span><span class="sk sk-line"></span><span class="sk sk-card"></span></div>`;
  }

  function completeHTML() {
    return `<section class="state is-done">
      <span class="state-mark">${ICON_DONE}</span>
      <h3 class="state-title">آموزش تکمیل شد</h3>
      <p class="state-body">همه نکته‌های این مرحله رو دیدی. حالا با آزمون ببین چقدرش یادت مونده.</p>
      <p class="state-note"><strong>فعالیت امروزت ثبت شد</strong> و استریکت حفظ می‌شه. مرحله بعد فقط با قبولی در آزمون باز می‌شه.</p>
    </section>`;
  }

  function errorHTML() {
    return `<section class="state">
      <span class="state-mark">${ICON_ALERT}</span>
      <h3 class="state-title">آموزش بارگذاری نشد</h3>
      <p class="state-body">یه مشکلی پیش اومد. دوباره امتحان کن؛ چیزی از پیشرفتت کم نمی‌شه.</p>
    </section>`;
  }

  function offlineHTML() {
    return `<section class="state">
      <span class="state-mark">${ICON_WIFI}</span>
      <h3 class="state-title">اتصال اینترنت قطع شد</h3>
      <p class="state-body">وقتی دوباره وصل شدی، آموزش از همین‌جا باز می‌شه.</p>
    </section>`;
  }

  function expiredHTML() {
    return `<section class="state">
      <span class="state-mark">${ICON_LOCK}</span>
      <h3 class="state-title">اشتراکت تموم شده</h3>
      <p class="state-body">آموزش مرحله‌های بعد از ۵ با اشتراک باز می‌شه. پیشرفت و رکوردهات سر جاشون می‌مونن.</p>
      <p class="state-note">پنج مرحله اول همچنان رایگانه و با اون‌ها می‌تونی استریکت رو حفظ کنی.</p>
    </section>`;
  }

  /* Footer: which buttons exist depends on phase, slide position and entry. */
  function renderFooter() {
    const prev = $("btn-prev"), primary = $("btn-primary"), second = $("btn-secondary");
    const p = state.phase;
    const set = (btn, label, action, opts = {}) => {
      btn.hidden = !label;
      if (!label) return;
      btn.innerHTML = opts.busy ? `<span class="spinner" aria-hidden="true"></span>${label}` : label;
      btn.dataset.action = action || "";
      btn.disabled = !!opts.disabled;
      btn.classList.toggle("is-busy", !!opts.busy);
    };
    prev.className = "btn btn-quiet";
    primary.className = "btn btn-primary";

    if (p === "loading") {
      set(prev, null); set(primary, "بعدی", "", { disabled: true }); set(second, null); return;
    }
    if (p === "loadError" || p === "offlineLoad") {
      set(prev, "خروج", "exit"); set(primary, "تلاش دوباره", "reload"); set(second, null); return;
    }
    if (p === "expired") {
      set(prev, "بازگشت", "exit"); set(primary, "تمدید اشتراک", "renew"); set(second, null); return;
    }
    if (p === "complete") {
      set(prev, null); set(primary, "شروع آزمون", "quiz"); set(second, "بازگشت به مرحله", "stage"); return;
    }

    // ready / submitting
    const submitting = p === "submitting";
    const secondary = { V1: ["شروع آزمون", "quiz"], V2: ["شروع آزمون", "quiz"], V3: ["تکرار آزمون", "retake"], V4: ["بازگشت به نتایج", "results"] }[state.entry];
    const lastAction = { V1: ["پایان آموزش", "finish"], V2: ["پایان آموزش", "finish"], V3: ["بازگشت به مرحله", "stage"], V4: ["بازگشت به نتایج", "results"] }[state.entry];

    set(prev, isFirst() ? null : "قبلی", "prev", { disabled: submitting });
    if (isLast()) {
      const blockedOffline = state.sim.offline && lastAction[1] === "finish";
      set(primary, submitting ? "در حال ثبت…" : lastAction[0], lastAction[1], { disabled: submitting || blockedOffline, busy: submitting });
    } else {
      set(primary, "بعدی", "next");
    }
    // On V4's last slide the primary already returns to results; don't repeat it.
    const hideSecondary = isLast() && state.entry === "V4";
    set(second, hideSecondary ? null : secondary[0], secondary[1], { disabled: submitting || (state.sim.offline && secondary[1] !== "results") });
  }

  /* ---------- Review panel ---------- */
  function currentStateId() {
    const p = state.phase;
    if (p === "loading") return "S6";
    if (p === "loadError") return "S7";
    if (p === "offlineLoad") return "S8";
    if (p === "expired") return "S9";
    if (p === "complete") return "S5";
    if (p === "submitting") return "S4";
    if (state.submitError) return "S7";
    if (state.offlineBanner) return "S8";
    return isFirst() ? "S1" : isLast() ? "S3" : "S2";
  }

  function buildPanel() {
    $("opt-lesson").innerHTML = LESSONS.map((l) =>
      `<button type="button" class="opt" role="radio" data-lesson="${l.id}"><small>Stage ${l.stage} · ${l.difficulty} · ${l.slides.length} slides</small>${l.title}</button>`).join("");
    $("opt-entry").innerHTML = ENTRIES.map((e) =>
      `<button type="button" class="opt" role="radio" data-entry="${e.id}" title="${e.note}"><small>${e.id}</small>${e.name}</button>`).join("");
    $("opt-state").innerHTML = STATES.map((s) =>
      `<button type="button" class="opt" data-state="${s.id}" aria-pressed="false"><small>${s.id}</small>${s.name}</button>`).join("");
  }

  function renderPanel() {
    document.querySelectorAll("[data-lesson]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.lesson === state.lesson.id)));
    document.querySelectorAll("[data-entry]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.entry === state.entry)));
    const sid = currentStateId();
    document.querySelectorAll("[data-state]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.state === sid));
      b.disabled = b.dataset.state === "S2" && total() < 3;
    });
    const entry = ENTRIES.find((e) => e.id === state.entry);
    $("state-hint").textContent = total() < 3 ? "S2 doesn't exist in a 2-slide lesson." : entry.note;
    $("ro-entry").textContent = `${entry.id} ${entry.name}`;
    $("ro-state").textContent = `${sid} ${STATES.find((s) => s.id === sid).name}`;
    $("ro-slide").textContent = ["ready", "submitting"].includes(state.phase) ? `${state.index + 1} / ${total()}` : "—";
  }

  function forceState(id) {
    clearTimeout(timer);
    $("sheet").hidden = true;
    state.hold = true;
    state.submitError = false;
    state.offlineBanner = false;
    const ready = (i) => { state.phase = "ready"; state.index = i; };
    switch (id) {
      case "S1": ready(0); break;
      case "S2": ready(1); break;
      case "S3": ready(total() - 1); break;
      case "S4": state.phase = "submitting"; state.index = total() - 1; break;
      case "S5": state.phase = "complete"; break;
      case "S6": state.phase = "loading"; break;
      case "S7": state.phase = "loadError"; break;
      case "S8": ready(state.index < total() ? state.index : 0); state.offlineBanner = true; break;
      case "S9": state.phase = "expired"; break;
    }
    if (id === "S4" && !["V1", "V2"].includes(state.entry)) state.entry = "V1";
    render();
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
  }
  function nudgeBanner() {
    const b = $("offline-banner");
    b.classList.remove("nudge"); void b.offsetWidth; b.classList.add("nudge");
  }

  /* ---------- Events ---------- */
  function act(action) {
    switch (action) {
      case "next": return go(1);
      case "prev": return go(-1);
      case "finish": return finish();
      case "reload": return open();
      case "exit": case "quiz": case "retake": case "stage": case "results": case "renew": return leave(action);
    }
  }

  ["btn-prev", "btn-primary", "btn-secondary"].forEach((id) =>
    $(id).addEventListener("click", (e) => act(e.currentTarget.dataset.action)));
  $("btn-close").addEventListener("click", () => leave("exit"));
  $("btn-sheet-back").addEventListener("click", () => { $("sheet").hidden = true; });
  $("btn-retry-submit").addEventListener("click", finish);

  $("btn-save").addEventListener("click", () => {
    const id = state.lesson.id;
    state.saved[id] = !state.saved[id];
    toast(state.saved[id] ? "مرحله به ذخیره‌شده‌ها اضافه شد" : "مرحله از ذخیره‌شده‌ها حذف شد");
    render();
  });

  $("btn-reconnect").addEventListener("click", () => {
    if (state.sim.offline) { nudgeBanner(); toast("هنوز به اینترنت وصل نیستی"); return; }
    state.offlineBanner = false;
    render();
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lesson],[data-entry],[data-state]");
    if (!b || b.disabled) return;
    if (b.dataset.lesson) { state.lesson = LESSONS.find((l) => l.id === b.dataset.lesson); state.offlineBanner = false; open(); }
    else if (b.dataset.entry) { state.entry = b.dataset.entry; state.offlineBanner = false; open(); }
    else forceState(b.dataset.state);
  });

  $("sim-offline").addEventListener("change", (e) => {
    state.sim.offline = e.target.checked;
    if (state.sim.offline && state.phase === "ready") state.offlineBanner = true;
    render();
  });
  $("sim-fail").addEventListener("change", (e) => { state.sim.fail = e.target.checked; });
  $("sim-expired").addEventListener("change", (e) => { state.sim.expired = e.target.checked; open(); });
  $("sim-dark").addEventListener("change", (e) => { document.documentElement.dataset.theme = e.target.checked ? "dark" : "light"; });

  // RTL reading order: ArrowLeft moves forward, ArrowRight moves back.
  document.addEventListener("keydown", (e) => {
    if (!$("sheet").hidden) { if (e.key === "Escape") $("sheet").hidden = true; return; }
    if (e.target.closest("input, .panel")) return;
    if (e.key === "ArrowLeft") go(1);
    if (e.key === "ArrowRight") go(-1);
  });

  // Swipe on the slide: drag rightward to go forward (RTL), leftward to go back.
  let sx = null, sy = null;
  $("content").addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  $("content").addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? 1 : -1);
  });

  if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    $("sim-dark").checked = true;
    document.documentElement.dataset.theme = "dark";
  }

  buildPanel();
  state.index = 3;  // open on the validation slide
  render();
})();
