/*
 * Gramma — test rules shared by the test page and the results page.
 * Spec: 1-MD/Gramma-02-Assessment.pdf and Gramma-03-Assessment-Results.pdf.
 * Data: data/tests/0001.json … (compiled from db/tests by db/build.mjs).
 *
 *   GrammaExam.pick(test, past)        → the questions for a new attempt
 *   GrammaExam.grade(test, attempt, past) → pass or fail, reasons, score
 *   GrammaExam.attempts(stage) / save(stage, attempt)   of the account in use, or of the one named last
 *
 * This prototype has no server, so attempts are kept in this browser (shell.js, own()) and the
 * answer keys are in the test file. In the app the server draws, grades and stores attempts,
 * and the answer keys never reach the phone.
 */
window.GrammaExam = (function () {
  'use strict';

  /* Score of one attempt, out of 1000 (spec 03, sample 1: 3 of 4 right in 40 s = 600 + 160 = 760).
   * Accuracy is worth 800 and speed 200. The spec gives one point of the speed curve (10 s a
   * question = 160); the straight line from 5 s (200) to 30 s (0) through it is this prototype's
   * assumption, to be replaced by the real formula. */
  const SCORE = { accuracy: 800, speed: 200, fastSec: 5, slowSec: 30 };
  const ATTEMPT_COEF = [1, 0.9, 0.8, 0.7, 0.6];      // 1st … 5th attempt of the day, never lower
  const LETTERS = ['A', 'B', 'C', 'D'];

  const clamp = (x) => Math.min(1, Math.max(0, x));
  // The attempt counter resets at midnight in Tehran.
  const tehranDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayKey = (t) => tehranDay.format(t);

  /* ---------- Storage ---------- */
  const key = (stage) => `attempts:${stage}`, own = (id) => window.GrammaShell.own(id);
  function attempts(stage, id) {
    try { return JSON.parse(own(id).get(key(stage)) || '[]'); } catch { return []; }
  }
  function save(stage, attempt) {
    const list = attempts(stage).filter((a) => a.id !== attempt.id);
    list.push(attempt);
    own().set(key(stage), JSON.stringify(list));
    return attempt;
  }

  /* ---------- Questions ---------- */
  // The sentence a question is about once answered correctly: the prompt with its blank filled,
  // or the chosen sentence itself. Used to keep two questions from testing the same sentence.
  function sentence(q, letter = q.answerKey) {
    const opt = q.options[letter];
    return q.prompt && q.prompt.includes('___') ? q.prompt.split('→').pop().trim().replace('___', opt) : opt;   // "The bag is light. → ___ light." is about its second sentence
  }

  function shuffle(list, rnd) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // How well the learner did per category and per skill, from finished attempts.
  function stats(past) {
    const by = new Map();
    const add = (k, ok) => { const s = by.get(k) || { right: 0, seen: 0 }; s.seen++; if (ok) s.right++; by.set(k, s); };
    for (const a of past) {
      if (!a.result) continue;
      for (const it of a.result.items) { add(`c:${it.category}`, it.correct); add(`s:${it.category}:${it.skill}`, it.correct); }
    }
    return (k) => { const s = by.get(k); return s ? s.right / s.seen : null; };
  }

  /* A new attempt (spec 02, the difficulty table and selection rules):
   * - no finished attempt yet: the test's fixed first attempt, every question standard;
   * - otherwise `perCategory` questions per category, unseen first, then the least recently seen,
   *   avoiding two questions with the same correct sentence; then `adaptiveCount.withHistory`
   *   of them swapped for a question on the weakest skill of the weaker category;
   * - categories alternate, and options are shuffled on every retry. */
  function pick(test, past, rnd = Math.random) {
    const A = test.assessment, sel = A.selection, bank = test.bank;
    const byId = new Map(bank.map((q) => [q.id, q]));
    const finished = past.filter((a) => a.result);
    const retry = finished.length > 0;

    let chosen;
    if (!retry) {
      chosen = A.firstAttempt.map((id) => ({ q: byId.get(id), adaptive: false }));
    } else {
      const lastSeen = new Map();
      for (const a of past) for (const it of a.items || []) lastSeen.set(it.id, Math.max(lastSeen.get(it.id) || 0, a.at));
      const rank = (q) => [lastSeen.has(q.id) ? 1 : 0, lastSeen.get(q.id) || 0, bank.indexOf(q)];
      const before = (x, y) => { const a = rank(x), b = rank(y); return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; };

      const perCat = sel.categories.map((cat) => {
        const pool = bank.filter((q) => q.category === cat).sort(before);
        const picked = [];
        const used = () => new Set(picked.map((q) => sentence(q)));
        for (const q of pool) if (picked.length < sel.perCategory && !used().has(sentence(q))) picked.push(q);
        for (const q of pool) if (picked.length < sel.perCategory && !picked.includes(q)) picked.push(q);
        return picked.map((q) => ({ q, adaptive: false }));
      });

      // Adaptive: replace a standard question in the weaker category with its weakest skill.
      const acc = stats(finished);
      for (let n = 0; n < (A.adaptiveCount.withHistory || 0); n++) {
        const cats = sel.categories.map((c, i) => ({ c, i, a: acc(`c:${c}`) ?? 1 })).sort((x, y) => x.a - y.a || x.i - y.i);
        for (const { c, i } of cats) {
          const list = perCat[i];
          const skills = [...new Set(bank.filter((q) => q.category === c).map((q) => q.skill))]
            .map((s) => ({ s, a: acc(`s:${c}:${s}`) })).filter((x) => x.a !== null).sort((x, y) => x.a - y.a);
          const weakest = skills[0]?.s;
          if (!weakest) continue;
          // Already drawn by the standard rule: that question is the adaptive one.
          const already = list.find((x) => !x.adaptive && x.q.skill === weakest);
          if (already) { already.adaptive = true; break; }
          const inList = new Set(list.map((x) => x.q.id));
          const swapIn = bank.filter((q) => q.category === c && q.skill === weakest && !inList.has(q.id)).sort(before)[0];
          const out = list.filter((x) => !x.adaptive && x.q.skill !== weakest).pop();
          if (swapIn && out) { list[list.indexOf(out)] = { q: swapIn, adaptive: true }; break; }
        }
      }
      // Alternate the categories: I am, You are, I am, You are …
      chosen = [];
      for (let k = 0; k < sel.perCategory; k++) for (const list of perCat) if (list[k]) chosen.push(list[k]);
    }

    return chosen.map(({ q, adaptive }) => ({
      id: q.id,
      category: q.category,
      skill: q.skill,
      adaptive,
      order: retry && sel.shuffleOptionsOnRetry ? shuffle(LETTERS, rnd) : LETTERS.slice()
    }));
  }

  /* ---------- Grading ---------- */
  function grade(test, attempt, past) {
    const A = test.assessment;
    const byId = new Map(test.bank.map((q) => [q.id, q]));
    const items = attempt.items.map((it) => ({ ...it, correct: it.choice === byId.get(it.id).answerKey }));
    const total = items.length;
    const right = items.filter((it) => it.correct).length;

    const reasons = [];
    if (right < A.minCorrect) reasons.push({ kind: 'total', right, total, need: A.minCorrect });
    const categories = A.selection.categories.map((name) => {
      const mine = items.filter((it) => it.category === name);
      const ok = mine.filter((it) => it.correct).length;
      const need = Math.ceil(mine.length * A.minAccuracyPerCategory);
      if (mine.length && ok < need) reasons.push({ kind: 'category', name, right: ok, total: mine.length, need });
      return { name, right: ok, total: mine.length };
    });
    const passed = reasons.length === 0;

    // Score
    const accuracy = total ? right / total : 0;
    const avgSec = total ? attempt.ms / total / 1000 : 0;
    const accuracyPts = Math.round(SCORE.accuracy * accuracy);
    const speedPts = Math.round(SCORE.speed * clamp(1 - (avgSec - SCORE.fastSec) / (SCORE.slowSec - SCORE.fastSec)));
    const today = past.filter((a) => a.day === attempt.day).length;          // exits and fails count too
    const coef = ATTEMPT_COEF[Math.min(today, ATTEMPT_COEF.length - 1)];
    const performance = Math.round((accuracyPts + speedPts) * coef);

    return {
      items, right, total, passed, reasons, categories,
      accuracy, avgSec, accuracyPts, speedPts, coef, attemptToday: today + 1,
      performance,
      competitive: passed ? performance : 0            // only a pass scores in the rankings
    };
  }

  /* Where this attempt stands against the earlier ones (spec 03, variants V1–V5). */
  function standing(result, past) {
    const passes = past.filter((a) => a.result?.passed);
    const prevBest = passes.length ? Math.max(...passes.map((a) => a.result.performance)) : null;
    let variant;
    if (!passes.length) variant = result.passed ? 'V1' : 'V2';
    else if (!result.passed) variant = 'V5';
    else variant = result.performance > prevBest ? 'V3' : 'V4';
    const best = Math.max(prevBest ?? 0, result.passed ? result.performance : 0);
    return { variant, prevBest, best, gain: prevBest === null ? null : result.performance - prevBest };
  }

  return { pick, grade, standing, sentence, attempts, save, dayKey, LETTERS };
})();
