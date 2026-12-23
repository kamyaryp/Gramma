/* GitHub Pages lets browsers keep a page for ten minutes, so after a push an old copy can still open, with the
 * old CSS and scripts it links to. This asks the server for the current page when the page opens, and again when
 * its tab comes back to the front, and reloads if its version (the ?v= on its links) has changed. Offline, or
 * already current: nothing happens. The gallery's frames skip it: their address carries the gallery's version. */
(() => {
  'use strict';
  if (window !== window.top) return;
  const versionIn = (html) => (html.match(/\?v=(\w+)/) || [])[1];
  const mine = versionIn(document.currentScript.src);
  const isTest = /\/test\.html$/.test(location.pathname);
  let touched = false, last = 0;
  ['pointerdown', 'keydown'].forEach((t) => addEventListener(t, () => { touched = true; }, { once: true, capture: true }));

  function check() {
    if (Date.now() - last < 10000) return;
    last = Date.now();
    fetch(location.pathname, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((html) => {
        const live = versionIn(html);
        if (!mine || !live || live === mine) return;
        if (isTest && touched) return;                      // a reload would throw away the answers so far
        const key = 'gramma:reloaded:' + location.pathname + location.search;
        if (sessionStorage.getItem(key) === live) return;   // once per version, so it can never loop
        sessionStorage.setItem(key, live);
        location.reload();
      })
      .catch(() => {});
  }
  check();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  addEventListener('pageshow', (e) => { if (e.persisted) check(); });   // back and forward
})();
