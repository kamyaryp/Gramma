/*
 * Gramma — the public check of a certificate: what its QR code and its address open. No account, no app around it.
 *
 * It shows what is printed on the sheet and nothing else of the learner: no profile, rank or records. In this prototype it
 * knows the sample certificate and those issued in this browser (cert.js); the app would ask the server.
 *
 * URL: verify.html?id=GRM-XXXX-XXXX  l=en  theme  embed=1
 */
(function () {
  'use strict';

  const U = window.GrammaShell, C = window.GrammaCert, { $, esc } = U, q = U.params, lang = q.get('l') === 'en' ? 'en' : 'fa';
  const T = {
    fa: { title: 'استعلام گواهی', valid: 'گواهی معتبر', none: 'گواهی پیدا نشد', ask: 'شناسه گواهی', check: 'استعلام', again: 'استعلام یک گواهی دیگر', wrong: 'شناسه درست نیست. دوباره نگاهش کنید.', noneText: 'شناسه را با روی گواهی مقایسه کنید.',
      name: 'نام', course: 'دوره', stages: 'مرحله‌های قبول‌شده', date: 'تاریخ پایان', id: 'شناسه', other: 'English', zoom: 'دیدن گواهی در تمام صفحه', view: { title: 'گواهی', close: 'بستن' } },
    en: { title: 'Verify a certificate', valid: 'Valid certificate', none: 'Certificate not found', ask: 'Certificate ID', check: 'Verify', again: 'Verify another certificate', wrong: 'This ID is not right. Please check it again.', noneText: 'Compare the ID with the one on the certificate.',
      name: 'Name', course: 'Course', stages: 'Stages passed', date: 'Completed', id: 'Certificate ID', other: 'فارسی', zoom: 'See the certificate full screen', view: { title: 'Certificate', close: 'Close' } }
  }[lang];

  const to = (id, l = lang) => `verify.html?${new URLSearchParams({ ...(id ? { id } : {}), ...(l === 'en' ? { l } : {}), ...(q.get('theme') ? { theme: q.get('theme') } : {}) })}`;
  const asked = q.get('id'), id = C.parse(asked), rec = id && C.find(id);

  const form = (value) => `<form class="stack" id="ask" novalidate><div class="field-in"><label for="id">${T.ask}</label>
      <input id="id" lang="en" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="GRM-XXXX-XXXX" value="${esc(value)}" aria-describedby="id-note"><p id="id-note"></p></div>
      <button class="btn btn-primary" type="submit">${T.check}</button></form>`;
  const top = (icon, title, text = '') => `<section class="verdict">${U.stateIcon(icon)}<h1 class="verdict-title">${title}</h1>${text && `<p class="verdict-text">${text}</p>`}</section>`;
  const row = (label, value) => `<div class="line"><dt>${label}</dt><dd>${value}</dd></div>`;

  function valid() {
    return `${top('done', T.valid)}
      <div class="card"><button class="cert-paper" type="button" id="paper" aria-label="${T.zoom}">${C.svg(rec, lang)}</button></div>
      <dl class="card check-facts">${row(T.name, esc(rec[lang]))}${row(T.course, C.WORDS[lang].course)}${row(T.stages, U.of(...[rec.stages, rec.stages].map((n) => C.count(n, lang))))}${row(T.date, C.day(rec.date, lang))}${row(T.id, `<bdi lang="en" dir="ltr">${rec.id}</bdi>`)}</dl>
      <a class="btn btn-quiet is-link" href="${esc(to())}">${T.again}</a>`;
  }

  document.title = `${rec ? rec[lang] : T.title} · Gramma`;
  $('other').textContent = T.other; $('other').lang = lang === 'en' ? 'fa' : 'en'; $('other').href = to(asked, lang === 'en' ? 'fa' : 'en');
  $('body').innerHTML = rec ? valid() : id ? top('error', T.none, T.noneText) + form(asked) : top('search', T.title) + form(asked || '');

  if (rec) {
    C.ready().then(() => { $('paper').innerHTML = C.svg(rec, lang); });      // the name is measured in its own font
    $('paper').addEventListener('click', (e) => C.view(rec, lang, T.view, e.currentTarget));
  } else {
    const say = (text) => { $('id-note').textContent = text; $('id-note').className = text ? 'is-bad' : ''; $('id').toggleAttribute('aria-invalid', !!text); };
    if (asked && !id) say(T.wrong);
    $('id').addEventListener('input', () => say(''));
    $('ask').addEventListener('submit', (e) => { e.preventDefault(); const it = C.parse($('id').value); if (it) location.href = to(it); else { say(T.wrong); $('id').focus(); } });
  }
})();
