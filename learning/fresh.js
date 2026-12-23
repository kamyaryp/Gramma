/* GitHub Pages lets browsers keep a page for ten minutes, so after a push an old copy can still open, with the
 * old CSS and scripts it links to. This asks the server for the current page once, when the page opens, and
 * reloads if its version (the ?v= on its links) has changed. Offline, or already current: nothing happens. */
(() => {
  'use strict';
  const versionIn = (html) => (html.match(/\?v=(\w+)/) || [])[1];
  const mine = versionIn(document.currentScript.src);
  let touched = false;                                    // never reload under someone who has started
  const touch = () => { touched = true; };
  ['pointerdown', 'keydown'].forEach((t) => addEventListener(t, touch, { once: true, capture: true }));

  fetch(location.pathname, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.text() : ''))
    .then((html) => {
      const live = versionIn(html);
      if (!mine || !live || live === mine || touched) return;
      const key = 'gramma:reloaded:' + location.pathname + location.search;
      if (sessionStorage.getItem(key) === live) return;   // once per version, so it can never loop
      sessionStorage.setItem(key, live);
      location.reload();
    })
    .catch(() => {});
})();
