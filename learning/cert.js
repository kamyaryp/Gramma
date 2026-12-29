/*
 * Gramma — the certificate: its drawing, its files (PDF, PNG), its number and the register the public check reads.
 *
 * One A4 sheet, landscape, drawn as SVG in two languages from the same record { id, fa, en, date, stages, levels }. The screen,
 * the PDF and the picture are this one drawing. It is a document: it looks the same in both themes.
 * The band at its edge is marbled like the endpapers of old notebooks, dithered like the app's pictures. The marbling comes
 * from the number, so every certificate has its own and the check shows the same one. It says nothing about the learner's records.
 */
window.GrammaCert = (function () {
  'use strict';

  const U = window.GrammaShell, SITE = 'https://kamyaryp.github.io/Gramma/learning/verify.html', KEY = 'gramma:certs';
  const W = 1188, H = 840, DOT = 3.5, COLS = 80, ROWS = 240, BAND = COLS * DOT, M = 72, ROOM = W - BAND - 2 * M;   // 4 units are 1 mm
  const INK = '#141311', BODY = '#4a4740', MUT = '#625d55', HAIR = '#d6d1c8', PAPER = '#ffffff', TONES = ['#ffe3d4', '#ffc3a6', '#ff8f5e', '#ff5b1f', '#c93c0a'], EMPTY = '#ece8e1';
  const esc = U.esc, FA = 'Darbareh, Geist, sans-serif', EN = 'Geist, Darbareh, sans-serif';

  /* ---------- Number: GRM-XXXX-XXXX, no letters that read as digits; the last one checks the others ---------- */
  const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const check = (s) => ABC[[...s].reduce((a, c, i) => (a + (ABC.indexOf(c) + 1) * (2 * i + 3)) % 31, 0)];
  function newId() { const s = [...crypto.getRandomValues(new Uint8Array(7))].map((b) => ABC[b & 31]).join(''); return shape(s + check(s)); }
  const shape = (s) => `GRM-${s.slice(0, 4)}-${s.slice(4)}`;
  // What somebody typed → the number, or null when it cannot be one
  function parse(text) {
    const s = String(text || '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^GRM/, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    return s.length === 8 && [...s].every((c) => ABC.includes(c)) && check(s.slice(0, 7)) === s[7] ? shape(s) : null;
  }

  /* ---------- Register: the sample, known to everyone, and what was issued in this browser. In the app: the server's ---------- */
  const SAMPLE = { id: shape('7K4M9Q2' + check('7K4M9Q2')), fa: 'ترانه رستگار', en: 'Taraneh Rastegar', date: Date.UTC(2026, 11, 20, 9), stages: 1200, levels: 30 };
  const kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const find = (id) => [SAMPLE, ...kept()].find((c) => c.id === id) || null;
  function issue(data, keep = true) { const c = { ...data, id: newId() }; if (keep) try { localStorage.setItem(KEY, JSON.stringify([...kept(), c])); } catch { /* private mode: this page only */ } return c; }
  const link = (c, lang) => `${SITE}?id=${c.id}${lang === 'en' ? '&l=en' : ''}`;

  /* ---------- Words ---------- */
  const day = (t, lang) => new Date(t).toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tehran' });
  const count = (n, lang) => Number(n).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-GB', { useGrouping: lang !== 'fa' });
  const WORDS = {
    fa: { kind: 'گواهی پایان دوره', did: (n) => `با قبولی در آزمون همه ${n} مرحله، این دوره را به پایان رساند:`, course: 'گرامر زبان انگلیسی', date: 'تاریخ پایان', levels: 'سطح', stages: 'مرحله', id: 'شناسه', scan: 'استعلام' },
    en: { kind: 'Certificate of completion', did: (n) => `has passed the test of all ${n} stages and completed`, course: 'English Grammar', date: 'Completed', levels: 'Levels', stages: 'Stages', id: 'Certificate ID', scan: 'Verify at' }
  };

  /* ---------- Drawing ---------- */
  const pen = document.createElement('canvas').getContext('2d');
  const wide = (s, size, weight, font) => { pen.font = `${weight} ${size}px ${font}`; return pen.measureText(s).width; };
  // The name: as big as fits on one line; a long one goes on two
  function fit(name, room, font, max) {
    for (let size = max; size >= 56; size -= 2) if (wide(name, size, 600, font) <= room) return { size, lines: [name] };
    const w = name.split(' '), cuts = w.slice(1).map((_, i) => [w.slice(0, i + 1).join(' '), w.slice(i + 1).join(' ')]);
    const lines = cuts.sort((a, b) => Math.abs(a[0].length - a[1].length) - Math.abs(b[0].length - b[1].length))[0] || [name];
    let size = 60; while (size > 24 && Math.max(...lines.map((l) => wide(l, size, 600, font))) > room) size -= 2;
    return { size, lines };
  }

  const seedOf = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  function noise(seed) {
    const at = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const soft = (t) => t * t * (3 - 2 * t);
    return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = soft(x - i), v = soft(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function marble(id) {
    const n = noise(seedOf(id)), runs = TONES.map(() => ''), tone = (x, y) => {
      const u = n(x * 0.09, y * 0.05 + 9) * 6, v = n(x * 0.07 + 20, y * 0.05) * 6;
      return 0.62 * n(x * 0.11 + u, y * 0.07 + v) + 0.38 * Math.abs(Math.sin(n(x * 0.06 + v, y * 0.045 + u) * 9 + y * 0.05));
    };
    for (let y = 0; y < ROWS; y++) for (let x = 0, from = 0, was = -1; x <= COLS; x++) {
      const k = x === COLS ? -1 : Math.max(0, Math.min(4, Math.floor(tone(x / 4, y / 4) * 5.2 + BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5)));
      if (k === was) continue;
      if (was >= 0) runs[was] += `M${from * DOT} ${y * DOT}h${(x - from) * DOT}v${DOT}h-${(x - from) * DOT}z`;
      from = x; was = k;
    }
    return runs.map((d, i) => `<path fill="${TONES[i]}" d="${d}"/>`).join('');
  }

  // The seal: thirty teeth, one for each level
  function seal(c) {
    const teeth = Array.from({ length: c.levels * 2 }, (_, i) => { const a = (i / c.levels) * Math.PI, r = i % 2 ? 98 : 106; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; });
    return `<polygon points="${teeth.join(' ')}" fill="${PAPER}"/><circle r="86" fill="none" stroke="${INK}" stroke-width="3"/>
      <path id="seal-up" d="M-62 0a62 62 0 0 1 124 0" fill="none"/><path id="seal-down" d="M-76 0a76 76 0 0 0 152 0" fill="none"/>
      <g font-family="${EN}" font-weight="600" fill="${INK}" text-anchor="middle"><text font-size="21"><textPath href="#seal-up" startOffset="50%">Gramma</textPath></text><text font-size="21"><textPath href="#seal-down" startOffset="50%">English Grammar</textPath></text><text y="16" font-size="47" font-weight="700" letter-spacing="-1">${c.stages}</text></g>`;
  }
  function code(text, size) {
    const rows = window.GrammaQR(text), k = size / rows.length; let d = '';
    rows.forEach((r, y) => r.forEach((on, x) => { if (on && !r[x - 1]) { let n = 1; while (r[x + n]) n++; d += `M${x} ${y}h${n}v1h-${n}z`; } }));
    return `<path fill="${INK}" shape-rendering="crispEdges" transform="scale(${k})" d="${d}"/>`;
  }

  // draft: before it is issued, with no number, code, seal or marbling yet
  function svg(c, lang, { draft = false, css = '' } = {}) {
    const fa = lang === 'fa', w = WORDS[lang], font = fa ? FA : EN, x = fa ? W - M : M, dir = fa ? -1 : 1, name = c[lang] || '', t = fit(name || ' ', ROOM, font, fa ? 96 : 84);
    const text = (dx, y, size, weight, fill, s, more = '') => `<text x="${x + dir * dx}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}"${more}>${s}</text>`;
    const base = 372, step = t.size * 1.16, top = base - (t.lines.length - 1) * step, ltr = ` font-family="${EN}"${fa ? ' direction="ltr" text-anchor="end"' : ''}`;
    const fact = (dx, label, value, more) => text(dx, 676, 19, 400, MUT, label) + text(dx, 710, 24, 600, INK, value, more);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${w.kind}: ${name}, ${w.course}`)}" font-family="${font}" direction="${fa ? 'rtl' : 'ltr'}">${css}<rect width="${W}" height="${H}" fill="${PAPER}"/>
      <g transform="translate(${fa ? 0 : W - BAND} 0)"><rect width="${BAND}" height="${H}" fill="${EMPTY}"/>${draft ? '' : `<g class="cert-band" shape-rendering="crispEdges">${marble(c.id)}</g><g transform="translate(${BAND / 2} ${H - 172})"><g class="cert-seal">${seal(c)}</g></g>`}</g>
      ${text(0, 104, 38, 700, INK, 'Gramma', ltr + ' letter-spacing="-0.8"')}
      ${text(0, top - t.size - 28, 26, 500, MUT, w.kind)}
      ${t.lines.map((l, i) => text(0, top + i * step, t.size, 600, INK, esc(l), ` class="cert-name"${fa ? '' : ' letter-spacing="-1.2"'}`)).join('')}
      ${text(0, 436, 26, 400, BODY, w.did(count(c.stages, lang)))}
      ${text(0, 504, 52, 600, INK, w.course, fa ? '' : ' letter-spacing="-0.6"')}
      <path d="M${M + (fa ? BAND : 0)} 610h${ROOM}" stroke="${HAIR}" stroke-width="1.5"/>
      <g class="cert-proof"><g transform="translate(${fa ? W - M - 124 : M} 644)">${draft ? `<rect width="124" height="124" fill="${EMPTY}"/>` : code(link(c, lang), 124)}</g></g>
      ${fact(156, w.date, day(c.date, lang))}${fact(434, w.levels, count(c.levels, lang))}${fact(538, w.id, draft ? '–' : c.id, ltr)}
      ${draft ? '' : text(156, 764, 17, 400, MUT, `${w.scan} <tspan font-family="${EN}">${SITE.replace('https://', '')}</tspan>`)}</svg>`;
  }
  /* ---------- Files ----------
   * A picture of an SVG sees none of the page's fonts, so the drawing takes them along. 3564 x 2520 dots: A4 at 305 dpi. */
  const FACES = [['Geist', '100 900', 'Geist-Variable'], ['Darbareh', 400, 'darbarehFaNumWeb-Regular'], ['Darbareh', 500, 'darbarehFaNumWeb-Medium'], ['Darbareh', 600, 'darbarehFaNumWeb-SemiBold'], ['Darbareh', 700, 'darbarehFaNumWeb-Bold']];
  const ready = () => Promise.all(FACES.map(([f, w]) => document.fonts.load(`${w === '100 900' ? 600 : w} 20px ${f}`, 'Aب')));
  let faces = null;
  const dataURL = (blob) => new Promise((done, fail) => { const f = new FileReader(); f.onload = () => done(f.result); f.onerror = fail; f.readAsDataURL(blob); });
  const embed = () => (faces ||= Promise.all(FACES.map(async ([family, weight, file]) => {
    const res = await fetch(`assets/fonts/${file}.woff2`); if (!res.ok) throw new Error(file);
    return `@font-face{font-family:${family};font-weight:${weight};src:url(${await dataURL(await res.blob())}) format("woff2")}`;
  })).then((all) => `<style>${all.join('')}</style>`).catch((e) => { faces = null; throw e; }));
  async function picture(c, lang, scale) {
    await ready();
    const url = URL.createObjectURL(new Blob([svg(c, lang, { css: await embed() }).replace('<svg ', `<svg width="${W * scale}" height="${H * scale}" `)], { type: 'image/svg+xml' }));
    try {
      const img = new Image(); img.src = url; await img.decode();
      const cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
      cv.getContext('2d').drawImage(img, 0, 0); return cv;
    } finally { URL.revokeObjectURL(url); }
  }
  const png = async (c, lang) => { const cv = await picture(c, lang, 2); return new Promise((done, fail) => cv.toBlob((b) => (b ? done(b) : fail(new Error('png'))), 'image/png')); };

  /* The PDF: one A4 page holding the drawing without loss, its address as a link, and the English words under it unseen, so
   * that a search or a hiring system can read them. */
  async function pdf(c, lang) {
    const cv = await picture(c, lang, 3), w = cv.width, h = cv.height, px = cv.getContext('2d').getImageData(0, 0, w, h).data, rgb = new Uint8Array(w * h * 3);
    for (let i = 0, j = 0; i < px.length; i += 4) { rgb[j++] = px[i]; rgb[j++] = px[i + 1]; rgb[j++] = px[i + 2]; }
    const image = new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
    const K = 841.89 / W, y = (n) => (595.28 - n * K).toFixed(2), x = (n) => (n * K).toFixed(2), fa = lang === 'fa', e = WORDS.en;
    const plain = (s) => s.replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, '\\$&'), wide16 = (s) => `<FEFF${[...Array(s.length).keys()].map((i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('')}>`;
    const words = (fa ? [[72, 710, 24, c.id]] : [[72, 104, 38, 'Gramma'], [72, 260, 26, e.kind], [72, 372, 60, c.en], [72, 436, 26, e.did(count(c.stages, 'en'))], [72, 504, 52, e.course], [228, 710, 24, `${e.date}: ${day(c.date, 'en')}, ${e.id}: ${c.id}`], [228, 764, 17, `${e.scan} ${link(c, 'en')}`]])
      .map(([a, b, size, t]) => `BT /F1 ${(size * K).toFixed(1)} Tf 3 Tr 1 0 0 1 ${x(a)} ${y(b)} Tm (${plain(t)}) Tj ET`).join('\n');
    const page = `q 841.89 0 0 595.28 0 0 cm /Im1 Do Q\n${words}`, left = fa ? BAND + M : M;
    const objects = [
      `<< /Type /Catalog /Pages 2 0 R /Lang (${lang}) /ViewerPreferences << /DisplayDocTitle true >> >>`, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Contents 4 0 R /Resources << /XObject << /Im1 5 0 R >> /Font << /F1 6 0 R >> >> /Annots [7 0 R] >>',
      `<< /Length ${page.length} >>\nstream\n${page}\nendstream`,
      [`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${image.length} >>\nstream\n`, image, '\nendstream'],
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Type /Annot /Subtype /Link /Rect [${x(left)} ${y(780)} ${x(left + ROOM)} ${y(636)}] /Border [0 0 0] /A << /S /URI /URI (${link(c, lang)}) >> >>`,
      `<< /Title ${wide16(`${WORDS[lang].kind}, ${c[lang]}`)} /Author (Gramma) /Subject ${wide16(WORDS[lang].course)} >>`
    ];
    const bytes = new TextEncoder(), out = [], from = []; let at = 0;
    const add = (p) => { const b = typeof p === 'string' ? bytes.encode(p) : p; out.push(b); at += b.length; };
    add('%PDF-1.5\n');
    objects.forEach((o, i) => { from.push(at); add(`${i + 1} 0 obj\n`); [o].flat().forEach(add); add('\nendobj\n'); });
    const xref = at;
    add(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${from.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 8 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(out, { type: 'application/pdf' });
  }
  function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  const fileName = (c, lang, type) => `Gramma-${c.id}-${lang}.${type}`;
  // LinkedIn's own form, already filled in; nothing is sent until the learner saves it there
  function linkedin(c) {
    const d = new Date(c.date);
    return `https://www.linkedin.com/profile/add?${new URLSearchParams({ startTask: 'CERTIFICATION_NAME', name: WORDS.en.course, organizationName: 'Gramma', issueYear: d.getUTCFullYear(), issueMonth: d.getUTCMonth() + 1, certUrl: link(c, 'en'), certId: c.id })}`;
  }

  /* ---------- The whole screen ----------
   * Tapped, the sheet turns on its side and fills the phone, the way a phone is turned for it. */
  function view(c, lang, words, from) {
    const layer = document.createElement('div'), host = document.getElementById('device') || document.body, screen = document.getElementById('screen');
    layer.className = 'cert-view'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', words.title);
    layer.innerHTML = `<div class="cert-turn">${svg(c, lang, { draft: words.draft })}</div><button class="icon-btn" type="button" aria-label="${words.close}"><svg width="24" height="24" aria-hidden="true"><use href="#i-close"/></svg></button>`;
    const close = () => { if (layer.classList.contains('is-closing')) return; layer.classList.add('is-closing'); removeEventListener('popstate', close); screen.inert = false; if (from.isConnected) from.focus({ preventScroll: true }); setTimeout(() => layer.remove(), 240); };
    layer.addEventListener('click', close);
    layer.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') e.preventDefault(); });
    addEventListener('popstate', close);
    host.append(layer); screen.inert = true; layer.querySelector('button').focus({ preventScroll: true });
  }

  return { W, H, SAMPLE, newId, parse, find, issue, link, day, count, svg, ready, png, pdf, save, fileName, linkedin, view, WORDS };
})();
