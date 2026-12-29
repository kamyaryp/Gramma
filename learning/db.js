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
 * A stage the database does not have yet gets sample content (demo.js), under the stage's own title: sample is true on it, and
 * borrowed as well when the text is another stage's.
 *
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

  async function read(kind, stage) {
    if ((await get(`${kind}/index.json`)).rows.some((r) => r[0] === stage)) return get(`${kind}/${pad(stage)}.json`);
    const D = window.GrammaDemo, one = kind.slice(0, -1);
    if (!D || stage > D.TOTAL) throw new Error(`no stage ${stage}`);
    return D[one](stage) || { ...(await get(`${kind}/${pad(D.base(stage))}.json`)), stage, title: window.GrammaApp.stage(stage).title, free: false, sample: true, borrowed: true };
  }

  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));

  return {
    lesson: (stage) => read('lessons', stage),
    lessons: () => get('lessons/index.json').then(rows),
    tests: () => get('tests/index.json').then(rows),
    test: (stage) => read('tests', stage),
    prefetch(stage) {
      idle(() => { get(`lessons/${pad(stage)}.json`).catch(() => { /* not there: nothing to prefetch */ }); });
    }
  };
})();
