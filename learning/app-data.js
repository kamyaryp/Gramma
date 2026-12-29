/*
 * Gramma — the data behind the three tabs: the account, the path's stages and the two rankings.
 *
 * There is no server in this prototype, so there are two kinds of account:
 *   - "me" (?u=me): this browser. Passes, records, today's points, streak and accuracy come from the
 *     tests really taken here (exam.js), the half-read lesson and the bookmarks from the learning page.
 *   - the sample accounts (?u=raha …), one for each state worth seeing: see SAMPLES. Raha is the specs' own example and the
 *     one the app opens with. They are alive: a test passed in one opens its next stage and adds to its score, for this visit.
 * Stages 1 to 5, the free ones, have a real lesson and test (../data), and the others sample ones (demo.js). Their titles, the 1200 total (Figma, spec 06) and
 * every rival are samples. Rivals' scores follow one curve fixed by the spec's sample: Raha, 126,400 points, rank 87.
 */
window.GrammaApp = (function () {
  'use strict';

  const X = window.GrammaExam, DB = window.GrammaDB, U = window.GrammaShell, D = window.GrammaDemo;
  const TOTAL = 1200, PER_TIER = 40, FREE = U.FREE, DAY = 86400000;
  const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 1.7) * 43758.5453; return x - Math.floor(x); };
  const store = {
    get(k, area = localStorage) { try { return area.getItem(k); } catch { return null; } },
    set(k, v, area = localStorage) { try { area.setItem(k, v); } catch { /* private mode: this page only */ } }
  };

  /* ---------- Stages ---------- */
  const T = `I am / You are|من هستم، تو هستی;He is / She is|او هست;It is|این هست;We are / They are|ما هستیم، آن‌ها هستند;Am I …? / Is he …? / Are you …?|سؤال با am و is و are;am not / is not / are not|نیستم، نیست، نیستند;Short forms with be|شکل کوتاه am و is و are;Short answers with be|جواب‌های کوتاه;a / an|یک;Plural nouns|اسم‌های جمع;Irregular plurals|جمع‌های بی‌قاعده;this / that|این، آن;these / those|این‌ها، آن‌ها;my / your|مال من، مال تو;his / her / its|مال او;our / their|مال ما، مال آن‌ها;Possessive 's|مالکیت با 's;Adjectives before nouns|صفت پیش از اسم;What is / What are|چی هست، چی هستند;Who is / Who are|کی هست، کی هستند;Where is / Where are|کجاست، کجا هستند;in / on / under|در، روی، زیر;next to / between|کنار، بین;There is / There are|وجود دارد;There isn't / There aren't|وجود ندارد;Is there / Are there|آیا وجود دارد;have / has|داشتن;don't have / doesn't have|نداشتن;Do you have / Does he have|داری، دارد;I work / You work|من کار می‌کنم;He works / She works|فعل با s;Spelling of -s|املای s آخر فعل;don't / doesn't|فعل منفی حال;Do you / Does she|سؤال با do;Short answers with do|جواب کوتاه با do;always / never|همیشه، هیچ‌وقت;usually / often|معمولاً، اغلب;every day / on Mondays|هر روز، دوشنبه‌ها;at / on / in for time|حرف اضافه زمان;What time / When|چه ساعتی، کی;How often|هر چند وقت یک بار;like / love + -ing|دوست داشتن کاری;can|توانستن;can't|نتوانستن;Can you|می‌توانی;me / him / her / them|من را، او را، آن‌ها را;Go! / Don't go!|برو، نرو;Let's|بیا با هم;I am working|دارم کار می‌کنم;Spelling of -ing|املای ing;I'm not working|دارم کار نمی‌کنم;Are you working|داری کار می‌کنی;work / am working|حال ساده یا استمراری;know / want / need|فعل‌های حالت;Countable and uncountable|قابل شمارش یا نه;some / any|مقداری، هیچ;much / many|زیاد;a lot of / a few / a little|زیاد، چندتا، کمی;How much / How many|چقدر، چندتا;was / were|بودم، بودند;wasn't / weren't|نبودم، نبودند;Were you / Was it|بودی، بود;worked / lived|گذشته باقاعده;Spelling of -ed|املای ed;went / saw / had|گذشته بی‌قاعده;bought / thought / taught|گذشته بی‌قاعده، گروه دوم;didn't|گذشته منفی;Did you|سؤال گذشته;What did you do|چه کار کردی;ago / last / yesterday|پیش، گذشته، دیروز;There was / There were|وجود داشت;could / couldn't|می‌توانستم، نمی‌توانستم;I was working|داشتم کار می‌کردم;when / while|وقتی که، در حالی که;used to|قبلاً عادت داشتم;bigger / faster|بزرگ‌تر، سریع‌تر;more important|مهم‌تر;better / worse|بهتر، بدتر;as big as|به بزرگیِ;the biggest|بزرگ‌ترین;the most important|مهم‌ترین;too / enough|زیادی، به اندازه کافی;quickly / well|قید حالت;going to|قصد داشتن;Are you going to|قصد داری;I'm meeting Sara|برنامه قطعی آینده;will / won't|آینده با will;will / going to|will یا going to;I'll help you|پیشنهاد و تصمیم لحظه‌ای;should / shouldn't|بهتر است;have to|مجبور بودن;don't have to|لازم نیست;must / mustn't|باید، نباید;may / might|شاید;Can I / Could I|اجازه گرفتن;Could you|درخواست مؤدبانه;would like|خواستن مؤدبانه;the / no article|حرف تعریف the;something / anyone|چیزی، کسی;both / either / neither|هر دو، یکی، هیچ‌کدام;to do / doing|مصدر یا ing;want to / want you to|خواستن از کسی;because / so|چون، پس;and / but / or|و، اما، یا;I have worked|ماضی نقلی;ever / never|تا حالا، هیچ‌وقت;just / already / yet|تازه، قبلاً، هنوز;for / since|به مدت، از وقتِ;did / have done|گذشته یا ماضی نقلی;If it rains|اگر باران ببارد`
    .split(';').map((x) => x.split('|'));
  const MORE = [['have been + -ing', 'ماضی نقلی استمراری'], ['Past perfect', 'ماضی بعید'], ['Future continuous', 'آینده استمراری'], ['Second conditional', 'شرطی نوع دوم'], ['Passive voice', 'جمله مجهول'], ['Reported speech', 'نقل‌قول'], ['Relative clauses', 'جمله‌واره موصولی'], ['Question tags', 'سؤال تأییدی'], ['Phrasal verbs', 'فعل‌های چندکلمه‌ای'], ['Third conditional', 'شرطی نوع سوم'], ['must be / might be', 'حدس با فعل وجهی'], ['wish / if only', 'ای کاش'], ['have something done', 'سپردن کاری به کسی'], ['Verb patterns', 'الگوی فعل‌ها'], ['Articles in detail', 'حرف تعریف، دقیق‌تر'], ['Linking words', 'کلمه‌های ربط']];
  const KIND = [['', ''], [': negative', '، منفی'], [': question', '، سؤالی'], [': order', '، ترتیب کلمه‌ها'], [': in stories', '، در داستان'], [': at work', '، در محل کار'], [': mistakes', '، اشتباه‌های رایج']];
  let real = new Map();                                     // the stages that exist in the lesson database
  function stage(n) {
    const r = real.get(n);
    if (r) return { n, title: r.title, fa: r.titleFa, slides: r.slides, questions: r.questions, real: true };
    const base = real.get(D.base(n)), size = D.lesson(n) ? { slides: D.lesson(n).slides.length, questions: D.test(n).assessment.size } : { slides: base?.slides, questions: base?.questions };   // the sample content's own
    if (n <= T.length) return { n, title: T[n - 1][0], fa: T[n - 1][1], ...size };
    const k = n - T.length - 1, topic = MORE[Math.floor(k / KIND.length) % MORE.length], kind = KIND[k % KIND.length], again = Math.floor(k / (KIND.length * MORE.length)) + 1;
    return { n, title: topic[0] + kind[0] + (again > 1 ? ` ${again}` : ''), fa: topic[1] + kind[1], ...size };
  }
  async function load() {
    const [lessons, tests] = await Promise.all([DB.lessons(), DB.tests().catch(() => [])]);
    const size = new Map(tests.map((t) => [t.stage, t.size]));
    real = new Map(lessons.map((l) => [l.stage, { ...l, questions: size.get(l.stage) }]));
  }

  const tierOf = (passed) => Math.min(TOTAL / PER_TIER, Math.floor(passed / PER_TIER) + 1);

  /* ---------- Tehran's day ---------- */
  const dayBefore = (n) => X.dayKey(Date.now() - n * DAY);
  function toMidnight() {                                   // minutes left of today's race
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', hour12: false }).format(Date.now()).split(':').map(Number);
    return 1440 - (h % 24) * 60 - m;
  }
  const faDate = (t, opt = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', ...opt }).format(t);
  const faClock = (t) => new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', hour12: false }).format(t);

  /* ---------- Learning tracks ----------
   * Each track has its own streak, level, stats, map and saved stages. There is one now, and its data is the account itself;
   * a second one (words) adds a line here with its own page, and data() returns that track's object. */
  const TRACKS = [{ id: 'grammar', name: 'گرامر', page: 'path.html', data: (person) => person }];

  /* ---------- Accounts ---------- */
  const sampleRecord = (seed, n, from = 640) => from + Math.round((1000 - from) / 10 * Math.pow(hash(n, seed), 0.75)) * 10;
  const medalsOf = (g, s, b) => ({ gold: g, silver: s, bronze: b, bonus: Math.min(15, g * 0.3 + s * 0.2 + b * 0.1) });
  // global score history, newest last: it only grows; the rank wanders with it
  const history = (score, days, seed) => Array.from({ length: days }, (_, i) => {
    const back = days - 1 - i, s = back === 0 ? score : Math.round(score * (1 - 0.0042 * back) - score * 0.002 * hash(i, seed));
    return { t: Date.now() - back * DAY, score: s, rank: back === 0 ? rankOf(score) : Math.max(1, Math.round(rankOf(s) * (1 + 0.05 * (hash(i, seed + 5) - 0.5)))) };
  });

  // The rivals' curve: score of the person at a global rank, and points of the person at a rank today.
  const globalAt = (r) => (r <= 87 ? 1180000 * Math.pow(r, -0.50026) : 126400 * Math.pow(87 / r, 1.6));
  const dailyAt = (r) => Math.max(0, 4900 - 73.4 * Math.pow(r - 1, 0.85));
  const place = (at, score, max) => { if (score <= 0) return null; let lo = 1, hi = max; while (lo < hi) { const m = (lo + hi) >> 1; if (at(m) <= score) hi = m; else lo = m + 1; } return lo; };
  const rankOf = (score) => place(globalAt, score, 5000000);
  const todayRankOf = (points) => place(dailyAt, points, 200);

  /* One account for each state worth seeing. low: the weakest records on its map (640 when not given); failed and pos: how its
   * current stage was left; today: [stage, points]. The scores sit on the rivals' curve, so each rank band has somebody. */
  const SAMPLES = {
    raha: { about: 'کاربر فعال', name: 'رها', handle: 'raha', passed: 96, sub: 'active', char: 1, score: 126400, medals: medalsOf(1, 2, 3), streak: [12, 29], stats: { acc: 89, sec: 11, first: 74, min: 1120 }, days: 90, saved: [7, 24, 43, 88],
      today: [[12, 900], [13, 880], [14, 850], [15, 820], [17, 800], [16, 760]] },
    fresh: { about: 'تازه‌وارد', name: 'کاربر ۴۸۲۱', handle: 'user4821', passed: 0, sub: 'none', char: 3, score: 0, medals: medalsOf(0, 0, 0), streak: [0, 0], stats: null, days: 0, saved: [], today: [] },
    start: { about: 'رد در آزمون', name: 'مانی', handle: 'mani', passed: 2, failed: true, sub: 'none', char: 4, score: 1690, medals: medalsOf(0, 0, 0), streak: [2, 2], stats: { acc: 68, sec: 19, first: 50, min: 21 }, days: 2, saved: [], today: [[2, 790]] },
    free: { about: 'پایان رایگان', name: 'نیما', handle: 'nima', passed: 5, sub: 'none', char: 5, score: 4320, medals: medalsOf(0, 0, 0), streak: [3, 3], stats: { acc: 84, sec: 13, first: 60, min: 46 }, days: 3, saved: [2], today: [] },
    half: { about: 'درس نیمه‌کاره', name: 'امیرمحمد حسینی‌پور', handle: 'amirmohammad.hp', passed: 47, pos: 1, low: 600, sub: 'active', char: 2, score: 67200, medals: medalsOf(0, 0, 1), streak: [1, 9], stats: { acc: 79, sec: 16, first: 58, min: 540 }, days: 26,
      saved: [3, 6, 9, 11, 14, 17, 18, 22, 25, 26, 29, 31, 34, 36, 40, 41, 44, 46], today: [[47, 720], [46, 610]] },
    mid: { about: 'استریک سوخته', name: 'هستی', handle: 'hasti', passed: 412, sub: 'active', char: 5, score: 458500, medals: medalsOf(2, 5, 4), streak: [0, 41], stats: { acc: 86, sec: 12, first: 71, min: 4610 }, days: 90, saved: [], today: [] },
    expired: { about: 'اشتراک تموم‌شده', name: 'کیان', handle: 'kian', passed: 689, sub: 'expired', char: 3, score: 563800, medals: medalsOf(4, 6, 5), streak: [0, 118], stats: { acc: 92, sec: 9, first: 81, min: 7930 }, days: 90, saved: [45, 320, 512], today: [] },
    top: { about: 'نفر اول', name: 'یکتا', handle: 'yekta', passed: 1168, low: 860, sub: 'active', char: 4, score: 1243700, medals: medalsOf(34, 22, 11), streak: [61, 187], stats: { acc: 98, sec: 6, first: 94, min: 13870 }, days: 90, saved: [12, 77, 340, 905, 1101], today: [[1168, 1000], [1167, 995], [1166, 990], [1165, 990], [1164, 985], [700, 960]] },
    last: { about: 'یک مرحله تا پایان', name: 'سامان', handle: 'saman', passed: TOTAL - 1, sub: 'active', char: 3, score: 681000, medals: medalsOf(7, 9, 12), streak: [33, 96], stats: { acc: 90, sec: 10, first: 79, min: 14650 }, days: 90, saved: [88, 1150], today: [[1199, 830], [1198, 905], [1197, 760]] },
    done: { about: 'پایان دوره', name: 'ترانه', handle: 'taraneh', passed: TOTAL, sub: 'active', char: 2, score: 985200, medals: medalsOf(21, 17, 9), streak: [214, 214], stats: { acc: 95, sec: 8, first: 88, min: 15240 }, days: 90, saved: [1, 600, 1200], today: [[40, 990], [512, 985], [1200, 960], [871, 955], [233, 940]] }
  };
  Object.values(SAMPLES).forEach((x) => { x.label = `${x.about}، ${U.fa(x.passed)} مرحله`; });

  const passes = (n, id) => X.attempts(n, id).filter((a) => a.result?.passed), bestOf = (n, id) => Math.max(0, ...passes(n, id).map((a) => a.result.performance));
  // A sample account and what was done in it during this visit: stages passed, better records, today's points, saved lessons.
  function sample(id) {
    const s = SAMPLES[id], seed = s.passed + 3, kept = U.own(id), today = X.dayKey(Date.now()), points = new Map(s.today), saved = new Set(s.saved);
    const was = (n) => (n <= s.passed ? Math.max(new Map(s.today).get(n) || 0, sampleRecord(seed, n, s.low)) : 0), record = (n) => Math.max(was(n), bestOf(n, id));
    let passed = s.passed, score = s.score; while (passed < TOTAL && passes(passed + 1, id).length) passed++;
    const tried = kept.keys('attempts:').map((k) => Number(k.slice(9)));
    tried.forEach((n) => { score += record(n) - was(n); const now = Math.max(0, ...passes(n, id).filter((a) => a.day === today).map((a) => a.result.performance)); if (now) points.set(n, Math.max(now, points.get(n) || 0)); });
    kept.keys('bm:').forEach((k) => saved[kept.get(k) === '1' ? 'add' : 'delete'](Number(k.slice(3))));
    const last = X.attempts(passed + 1, id).filter((a) => a.result).pop(), same = passed === s.passed, pos = kept.get(`pos:${passed + 1}`);
    const more = !s.today.length && tried.length ? 1 : 0;    // the first practice today carries the streak on
    return { id, ...s, passed, score, record, saved, today: [...points], streak: [s.streak[0] + more, Math.max(s.streak[1], s.streak[0] + more)],
      char: Number(kept.get('char')) || s.char, name: kept.get('name') || s.name, history: s.days ? history(score, s.days, seed) : [],
      failed: last ? !last.result.passed : same && !!s.failed, pos: pos !== null ? Number(pos) : (same && s.pos) || 0 };
  }

  // This browser's own account, worked out from what was really done here.
  function mine() {
    const tries = []; let passed = 0;
    for (let n = 1; ; n++) {
      const a = X.attempts(n, 'me'); if (!a.length) break;
      tries.push(...a.map((x) => ({ ...x, stage: n })));
      if (a.some((x) => x.result?.passed)) passed = n; else break;
    }
    const best = (n) => bestOf(n, 'me');
    const kept = U.own('me'), saved = kept.keys('bm:').filter((k) => kept.get(k) === '1').map((k) => Number(k.slice(3)));
    const score = Array.from({ length: passed }, (_, i) => best(i + 1)).reduce((a, b) => a + b, 0);
    const today = X.dayKey(Date.now()), byStage = new Map();
    tries.filter((a) => a.day === today && a.result?.passed).forEach((a) => byStage.set(a.stage, Math.max(byStage.get(a.stage) || 0, a.result.performance)));
    const days = new Set(tries.map((a) => a.day));
    let run = 0; for (let i = days.has(today) ? 0 : 1; days.has(dayBefore(i)); i++) run++;
    const sorted = [...days].sort(); let longest = 0, len = 0;
    sorted.forEach((d, i) => { len = i && Date.parse(d) - Date.parse(sorted[i - 1]) === DAY ? len + 1 : 1; longest = Math.max(longest, len); });
    const graded = tries.filter((a) => a.result), first = [...new Set(graded.map((a) => a.stage))].map((n) => graded.find((a) => a.stage === n).result.passed);
    const last = graded.filter((a) => a.stage === passed + 1).pop();
    const growth = []; let sum = new Map();                 // the score after each day that changed it
    graded.filter((a) => a.result.passed).forEach((a) => { sum.set(a.stage, Math.max(sum.get(a.stage) || 0, a.result.performance)); const s = [...sum.values()].reduce((x, y) => x + y, 0), row = { t: a.at, day: a.day, score: s, rank: rankOf(s) }; if (growth.length && growth[growth.length - 1].day === a.day) growth[growth.length - 1] = row; else growth.push(row); });
    return {
      id: 'me', name: kept.get('name') || 'کاربر ۱۲۰۷', handle: 'user1207', passed, sub: 'none', char: Number(kept.get('char')) || 1, score, medals: medalsOf(0, 0, 0), streak: [run, longest],
      stats: graded.length ? { acc: Math.round(100 * graded.reduce((s, a) => s + a.result.accuracy, 0) / graded.length), sec: Math.round(graded.reduce((s, a) => s + a.result.avgSec, 0) / graded.length), first: Math.round((100 * first.filter(Boolean).length) / first.length), min: null } : null,
      history: growth, saved: new Set(saved), today: [...byStage].map(([n, p]) => [n, p]), record: best, failed: !!last && !last.result.passed,
      pos: Number(kept.get(`pos:${passed + 1}`)) || 0, active: (back) => days.has(dayBefore(back))
    };
  }

  function account(id, patch = {}) {
    const a = SAMPLES[id] ? sample(id) : mine();
    Object.assign(a, patch);
    a.total = a.total || TOTAL;
    a.current = a.passed < a.total ? a.passed + 1 : null;
    a.tier = tierOf(Math.min(a.passed, TOTAL - 1));
    a.rank = patch.rank ?? rankOf(a.score);
    a.today = [...a.today].sort((x, y) => y[1] - x[1]);
    a.points = a.today.slice(0, 5).reduce((s, x) => s + x[1], 0);
    a.todayRank = todayRankOf(a.points);
    if (!a.active) {                                        // a sample: its streak, the day that broke it, and some days before
      const from = a.today.length ? 0 : 1, end = from + a.streak[0];
      a.active = (back) => (back < end ? back >= from : back > end && a.streak[1] > a.streak[0] && a.sub === 'active' && hash(back, a.passed) > 0.35);
    }
    a.locked = (n) => n > FREE && a.sub !== 'active';       // the content of a paid stage without a subscription
    a.keep = (k, v) => { a[k] = v; U.own(a.id).set(k, v); };
    return a;
  }

  // Every sample back to how it was
  const changed = () => Object.keys(SAMPLES).filter((id) => U.own(id).keys().length);
  const restore = () => changed().forEach((id) => { const kept = U.own(id); kept.keys().forEach(kept.remove); });

  /* ---------- Rivals (samples) ---------- */
  const NAMES = 'آرش arash,سارا sara,مهسا mahsa,پویا pouya,الناز elnaz,کاوه kaveh,نگار negar,سینا sina,یاسمن yasaman,بهرام bahram,شیدا sheyda,آرمان arman,هانیه hanieh,پارسا parsa,غزل ghazal,امید omid,لاله laleh,سهراب sohrab,نازنین nazanin,بابک babak,مریم maryam,فرهاد farhad,آیدا aida,رامین ramin,پریسا parisa,مانی mani,ساناز sanaz,داریوش dariush,شبنم shabnam,کسری kasra,مینا mina,حامد hamed,روشنک roshanak,سامان saman,بهار bahar,میلاد milad,تینا tina,نوید navid,گلناز golnaz,اشکان ashkan,فرناز farnaz,شایان shayan,نسترن nastaran,پیمان peyman,ویدا vida,کامران kamran,یلدا yalda,هومن houman,سپیده sepideh,بردیا bardia,عسل asal,مازیار maziar,درسا dorsa,رضا reza'.split(',').map((x) => x.split(' '));
  // One person, always the same one for the same number: a number is a global place.
  function rival(place) {
    const k = (place * 23 + Math.floor(place / 54) * 7) % NAMES.length, [name, en] = NAMES[k], score = Math.round(globalAt(place));
    const passed = Math.min(TOTAL, Math.max(1, Math.round(96 * Math.pow(score / 126400, 1.13)))), luck = Math.floor(18 * hash(place, 9) / Math.sqrt(place)) + (hash(place, 4) > 0.8 ? 1 : 0);
    return { id: `p${place}`, name, handle: `${en}${place < 54 ? '' : 10 + (place % 90)}`, char: 1 + Math.floor(5 * hash(place, 2)), passed, tier: tierOf(Math.min(passed, TOTAL - 1)), score, rank: place, medals: medalsOf(luck, Math.floor(luck * 0.8 + 2 * hash(place, 6)), Math.floor(3 * hash(place, 8))) };
  }
  const person = (id, a) => {
    const place = Number(String(id).slice(1)) || 1, p = rival(place);
    return { ...p, rank: a.rank && place >= a.rank ? place + 1 : place };   // the account sits among them
  };

  /* The rows of a table: the first hundred, then the account's own neighbourhood. { gap: true } stands for the ones between. */
  function board(kind, a) {
    const daily = kind === 'daily', mineAt = daily ? a.todayRank : a.rank, size = daily ? 140 : 100;
    const row = (r) => {
      if (r === mineAt) return { me: true, id: a.id, name: a.name, char: a.char, tier: a.tier, rank: r, globalRank: a.rank, value: daily ? a.points : a.score };
      const seat = mineAt && r > mineAt ? r - 1 : r;        // the place on the curve this rival holds
      if (!daily) { const p = rival(seat); return { ...p, rank: r, globalRank: r, value: p.score }; }
      const p = rival(1 + Math.floor(1400 * Math.pow(hash(seat, 12), 2)) + (seat % 3));
      return { ...p, rank: r, globalRank: p.rank, value: Math.round(dailyAt(seat) / 5) * 5 };
    };
    const rows = [], list = new Set();
    for (let r = 1; r <= Math.min(size, daily ? 139 + (mineAt ? 1 : 0) : size); r++) list.add(r);
    if (mineAt && mineAt > size) for (let r = Math.max(size + 1, mineAt - 4); r <= mineAt + 4; r++) list.add(r);
    let prev = 0;
    for (const r of list) { if (r !== prev + 1) rows.push({ gap: true }); rows.push(row(r)); prev = r; }
    return rows;
  }

  /* ---------- The review panel beside the phone (not part of the app) ----------
   * routes and states are [code, label]; pick(code) opens one, who(id) switches the account. */
  function panel({ title, note, routes, states, pick, who }) {
    const box = document.getElementById('preview');
    if (U.EMBED) return () => {};
    const radio = (name, value, html) => `<label><input type="radio" name="${name}" value="${value}"><span>${html}</span></label>`;
    box.innerHTML = `<div class="preview-inner">
      <p class="preview-kicker">${title}</p>
      <p class="preview-note">${note}</p>
      <fieldset class="field"><legend class="field-label">حساب</legend><div class="seg-control seg-control--one" id="pv-who">
        ${Object.entries(SAMPLES).map(([id, s]) => radio('who', id, `${s.name}، ${s.label}`)).join('')}${radio('who', 'me', 'خودم، در همین مرورگر')}</div></fieldset>
      <fieldset class="field"><legend class="field-label">مسیر ورود</legend><div class="state-grid">${routes.map(([c, l]) => `<button type="button" data-code="${c}"><b>${c}</b> ${l}</button>`).join('')}</div></fieldset>
      <fieldset class="field"><legend class="field-label">حالت صفحه</legend><div class="state-grid">${states.map(([c, l]) => `<button type="button" data-code="${c}"><b>${c}</b> ${l}</button>`).join('')}</div></fieldset>
      <fieldset class="field"><legend class="field-label">پوسته</legend><div class="seg-control seg-control--two" id="pv-theme">${radio('theme', 'light', 'روشن')}${radio('theme', 'dark', 'تیره')}</div></fieldset>
      <p class="preview-links"><a class="preview-link" href="path.html">مسیر</a><a class="preview-link" href="rank.html">رتبه‌بندی</a><a class="preview-link" href="profile.html">پروفایل</a><a class="preview-link" href="index.html">آموزش</a><a class="preview-link" href="test.html">آزمون</a><a class="preview-link" href="results.html">نتیجه</a><a class="preview-link" href="gallery.html">همه حالت‌ها کنار هم</a><a class="preview-link" href="system.html">سیستم طراحی</a></p>
    </div>`;
    box.addEventListener('change', (e) => { if (e.target.name === 'who') { U.remember(e.target.value); who(e.target.value); } if (e.target.name === 'theme') { U.setTheme(e.target.value); window.GrammaAvatar?.paint(); pick(null); } });
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-code]'); if (b) pick(b.dataset.code); });
    return ({ id, code }) => {
      box.querySelectorAll('[name="who"]').forEach((i) => { i.checked = i.value === id; });
      box.querySelectorAll('[name="theme"]').forEach((i) => { i.checked = i.value === U.theme(); });
      box.querySelectorAll('[data-code]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.code === code)));
    };
  }

  return { TOTAL, PER_TIER, FREE, SAMPLES, TRACKS, stage, load, account, changed, restore, person, board, rankOf, toMidnight, faDate, faClock, tierOf, hash, panel, store };
})();
