/*
 * Gramma — reads the compiled lesson database in /data (built from /db by db/build.mjs).
 *
 * One small file per lesson (data/lessons/0001.json …) so opening a lesson costs one request,
 * whatever the number of lessons. Each file is fetched once per page: later calls, prefetches
 * and repeated calls share the same promise. A failed fetch is forgotten, so it can be retried.
 *
 *   GrammaDB.lesson(1)        → { stage, title, titleFa, difficulty, free, slides: [{ title, blocks }] }
 *   GrammaDB.lessons()        → [{ stage, title, titleFa, difficulty, free, slides }]  (slides = count)
 *   GrammaDB.tests()          → [{ stage, title, difficulty, size, bank }]  (size = questions in one attempt)
 *   GrammaDB.test(1)          → the compiled test for stage 1
 *   GrammaDB.prefetch(2)      → loads lesson 2 in idle time, for the learner's next step
 */
window.GrammaDB = (function () {
  'use strict';

  const BASE = new URL('../data/', document.currentScript.src);
  const cache = new Map();
  const pad = (n) => String(n).padStart(4, '0');

  function get(path) {
    let p = cache.get(path);
    if (!p) {
      p = fetch(new URL(path, BASE)).then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${path}`);
        return r.json();
      });
      p.catch(() => cache.delete(path));
      cache.set(path, p);
    }
    return p;
  }

  // The index is stored as columns + rows to stay small at 1200 lessons; turn it back into objects.
  const rows = (index) => index.rows.map((r) => Object.fromEntries(index.fields.map((f, i) => [f, r[i]])));

  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));

  return {
    lesson: (stage) => get(`lessons/${pad(stage)}.json`),
    lessons: () => get('lessons/index.json').then(rows),
    tests: () => get('tests/index.json').then(rows),
    test: (stage) => get(`tests/${pad(stage)}.json`),
    prefetch(stage) {
      idle(() => { get(`lessons/${pad(stage)}.json`).catch(() => { /* not there: nothing to prefetch */ }); });
    }
  };
})();
