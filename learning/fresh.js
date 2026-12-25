/* GitHub Pages lets browsers keep a page for ten minutes, so after a push an old copy can still open, with the
 * old CSS and scripts it links to. This asks the server for the current page when the page opens, when its tab
 * comes back to the front, and every half minute while it stays in view (a page beside the editor never leaves
 * the front), and reloads if its version (the ?v= on its links) has changed. Offline, or already current: nothing
 * happens. A frame in the gallery asks only when it is not the version its address says (&r=). */
(() => {
  'use strict';
  const versionIn = (html) => (html.match(/\?v=(\w+)/) || [])[1];
  const mine = versionIn(document.currentScript.src);
  const live = (cache) => fetch(location.href, { cache }).then((r) => (r.ok ? r.text() : '')).then(versionIn).catch(() => {});

  if (window !== window.top) {
    const want = new URLSearchParams(location.search).get('r');
    if (!want || !mine || want === mine) return;
    let tries = 0;
    const again = () => live('reload').then((v) => { if (v === want) location.reload(); else if (++tries < 6) setTimeout(again, 5000 * tries); });
    again();
    return;
  }

  const isTest = /\/test\.html$/.test(location.pathname);
  let touched = 0, last = 0;
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((t) => addEventListener(t, () => { touched = Date.now(); }, { capture: true, passive: true }));

  function check() {
    if (Date.now() - last < 10000) return;
    last = Date.now();
    live('no-cache').then((v) => {
      if (!mine || !v || v === mine) return;
      if (isTest && touched) return;                      // a reload would throw away the answers so far
      const key = 'gramma:reloaded:' + location.pathname + location.search;
      if (sessionStorage.getItem(key) === v) return;      // once per version, so it can never loop
      sessionStorage.setItem(key, v);
      location.reload();
    });
  }
  check();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  addEventListener('pageshow', (e) => { if (e.persisted) check(); });   // back and forward
  setInterval(() => { if (!document.hidden && Date.now() - touched > 20000) check(); }, 30000);   // not under someone's hand
})();
