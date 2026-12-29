/*
 * Gramma — a QR code, drawn here so that the certificate needs no library and no outside service (ISO/IEC 18004).
 * GrammaQR(text) → rows of 0 and 1: byte mode, error correction M, versions 1 to 6 (up to 106 bytes), without the quiet zone.
 */
window.GrammaQR = (function () {
  'use strict';

  const EC = [10, 16, 26, 18, 24, 16], BLOCKS = [[16], [28], [44], [32, 32], [43, 43], [27, 27, 27, 27]];   // per version, level M
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
  const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

  function correction(data, n) {                            // Reed-Solomon: what is left after dividing by the generator
    let gen = [1];
    for (let i = 0; i < n; i++) { const next = [...gen, 0]; gen.forEach((g, j) => { next[j + 1] ^= mul(g, EXP[i]); }); gen = next; }
    const rest = [...data, ...Array(n).fill(0)];
    data.forEach((_, i) => { const k = rest[i]; if (k) gen.forEach((g, j) => { rest[i + j] ^= mul(g, k); }); });
    return rest.slice(-n);
  }

  function codewords(bytes, v) {
    const size = BLOCKS[v - 1].reduce((a, b) => a + b), bits = [];
    const put = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push((n >> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, size * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let i = 0; data.length < size; i++) data.push(i % 2 ? 17 : 236);
    let at = 0; const parts = BLOCKS[v - 1].map((n) => data.slice(at, at += n)), checks = parts.map((p) => correction(p, EC[v - 1]));
    const weave = (rows) => Array.from({ length: Math.max(...rows.map((r) => r.length)) }, (_, i) => rows.map((r) => r[i])).flat().filter((x) => x !== undefined);
    return [...weave(parts), ...weave(checks)];
  }

  const MASKS = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => (r * c) % 2 + (r * c) % 3, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2];

  // How hard a pattern is to scan: long runs, 2x2 blocks, shapes like the corners, too much of one colour
  function penalty(m) {
    const n = m.length, lines = [...m, ...m.map((_, c) => m.map((r) => r[c]))].map((l) => l.join('')); let p = 0;
    for (const l of lines) { for (const run of l.match(/0{5,}|1{5,}/g) || []) p += run.length - 2; for (let i = 0; i <= n - 11; i++) if (['10111010000', '00001011101'].includes(l.slice(i, i + 11))) p += 40; }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) { const s = m[r][c] + m[r][c + 1] + m[r + 1][c] + m[r + 1][c + 1]; if (s === 0 || s === 4) p += 3; }
    return p + 10 * Math.floor(Math.abs(m.flat().reduce((a, b) => a + b) * 20 / (n * n) - 10));
  }

  return function (text) {
    const bytes = [...new TextEncoder().encode(text)], v = 1 + BLOCKS.findIndex((b) => b.reduce((a, c) => a + c) >= bytes.length + 2);
    if (!v) throw new RangeError('QR: the text is too long');
    const n = 17 + 4 * v, words = codewords(bytes, v);
    const draw = (mask) => {
      const m = Array.from({ length: n }, () => Array(n).fill(null)), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) m[r][c] = x ? 1 : 0; };
      for (const [y, x] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(y + r, x + c, d !== 2 && d !== 4); }
      if (v > 1) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(n - 7 + r, n - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
      for (let i = 8; i < n - 8; i++) { m[6][i] = m[i][6] = i % 2 ? 0 : 1; }
      let f = mask << 10; for (let i = 14; i >= 10; i--) if ((f >> i) & 1) f ^= 0x537 << (i - 10);     // level M is 00
      f = ((mask << 10) | f) ^ 0x5412;
      for (let i = 0; i < 15; i++) { const b = (f >> i) & 1; set(i < 6 ? i : i < 8 ? i + 1 : n - 15 + i, 8, b); set(8, i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i, b); }
      set(n - 8, 8, 1);
      let i = 0;
      for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) { if (right === 6) right--; for (let k = 0; k < n; k++) { const r = up ? n - 1 - k : k; for (const c of [right, right - 1]) if (m[r][c] === null) { const bit = (words[i >> 3] >> (7 - (i & 7))) & 1; i++; m[r][c] = (bit || 0) ^ (MASKS[mask](r, c) ? 0 : 1); } } }
      return m;
    };
    return MASKS.map((_, k) => draw(k)).reduce((best, m) => (penalty(m) < penalty(best) ? m : best));
  };
})();
