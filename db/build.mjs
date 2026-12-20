// Compiles the authored lesson and test files in db/ into the runtime files in data/.
//
//   node db/build.mjs              check every file, then write data/
//   node db/build.mjs --check      check only, write nothing
//   node db/build.mjs --src <dir>  read the source files from another folder (e.g. D:\Gramma\DB)
//
// Source:  <src>/lessons/<n>/Gramma-Stage-<n>-Lesson.json   (folder names are matched case-insensitively)
//          <src>/tests/<n>/Gramma-Stage-<n>-Assessment.json
// Output:  data/lessons/index.json   one row per lesson, for lists and the learning path
//          data/lessons/0001.json    one file per lesson, only what the app renders, split into slides
//          data/tests/…              the same for tests
//
// Any error stops the build before a single file is written. Unchanged output files are not rewritten,
// and output files whose source is gone are deleted, so data/ always mirrors db/.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const srcArg = args.indexOf('--src');
const src = srcArg >= 0 ? resolve(args[srcArg + 1] ?? '') : join(repo, 'db');
const out = join(repo, 'data');

const pad = (n) => String(n).padStart(4, '0');
const errors = [];
const fail = (file, msg) => errors.push(`${relative(process.cwd(), file)}: ${msg}`);

/* ---------- Reading ---------- */

// <src>/<kind>/<n>/Gramma-Stage-<n>-<Kind>.json, with any capitalisation of the folder name.
function sourceFiles(kind, suffix) {
  const dirName = existsSync(src) && readdirSync(src).find((d) => d.toLowerCase() === kind);
  if (!dirName) return [];
  const dir = join(src, dirName);
  const files = [];
  for (const folder of readdirSync(dir, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const n = Number(folder.name);
    const path = join(dir, folder.name);
    if (!/^\d+$/.test(folder.name) || n < 1) { fail(path, 'folder name must be the stage number, like 1 or 120'); continue; }
    const names = readdirSync(path).filter((f) => f.toLowerCase().endsWith('.json'));
    const match = names.filter((f) => new RegExp(`^Gramma-Stage-0*${n}-${suffix}\\.json$`, 'i').test(f));
    if (match.length !== 1) {
      fail(path, `expected one file named Gramma-Stage-${String(n).padStart(3, '0')}-${suffix}.json, found ${names.length ? names.join(', ') : 'none'}`);
      continue;
    }
    files.push({ n, file: join(path, match[0]) });
  }
  return files.sort((a, b) => a.n - b.n);
}

function readJSON(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    fail(file, `not valid JSON (${e.message})`);
    return null;
  }
}

/* ---------- Lessons ---------- */

const text = (v) => typeof v === 'string' && v.trim() !== '';
const BLOCKS = {
  context: ['text'],         // a line of story in Persian, leading into the next example
  example: ['example', 'highlight', 'translation'],
  heading: ['text'],         // starts a new slide
  explanation: ['text'],
  rule: ['text']             // the rule itself, set apart on the slide
};
// Optional fields. An example can be marked as the correct form ("right": green line, tick) or a
// mistake ("wrong": red wave, cross). A wrong sentence may leave out its translation.
const OPTIONAL = { example: ['mark'] };
const MARKS = ['right', 'wrong'];

function compileLesson({ n, file }) {
  const L = readJSON(file);
  if (!L) return null;
  const bad = (msg) => fail(file, msg);
  const before = errors.length;

  if (L.stage !== n) bad(`"stage" is ${JSON.stringify(L.stage)} but the folder and file name say ${n}`);
  if (!text(L.title)) bad('"title" (English lesson name) is missing');
  if (!text(L.titleFa)) bad('"titleFa" (Persian lesson name) is missing');
  if (!/^D[1-5]$/.test(L.difficulty)) bad(`"difficulty" must be D1 to D5, not ${JSON.stringify(L.difficulty)}`);
  if (typeof L.free !== 'boolean') bad('"free" must be true or false');
  if (!Array.isArray(L.lesson) || !L.lesson.length) { bad('"lesson" must be a list of blocks'); return null; }

  // Split into slides: the blocks before the first heading make the opening slide, titled with titleFa;
  // every heading starts a new slide and becomes its title.
  const slides = [];
  let slide = null;
  L.lesson.forEach((b, i) => {
    const at = `lesson[${i}]`;
    const fields = BLOCKS[b?.type];
    if (!fields) { bad(`${at}: unknown "type" ${JSON.stringify(b?.type)} (use ${Object.keys(BLOCKS).join(', ')})`); return; }
    const optional = OPTIONAL[b.type] || [];
    const wrong = b.type === 'example' && b.mark === 'wrong';
    for (const f of fields) {
      if (wrong && f === 'translation' && b[f] === undefined) continue;
      if (!text(b[f])) bad(`${at} (${b.type}): "${f}" is missing or empty`);
    }
    for (const k of Object.keys(b)) if (k !== 'type' && !fields.includes(k) && !optional.includes(k)) bad(`${at} (${b.type}): unexpected field "${k}"`);
    if (b.mark !== undefined && !MARKS.includes(b.mark)) bad(`${at}: "mark" must be "right" or "wrong", not ${JSON.stringify(b.mark)}`);
    if (b.type === 'example' && text(b.example) && text(b.highlight) && !b.example.includes(b.highlight)) {
      bad(`${at}: highlight "${b.highlight}" is not in "${b.example}" (it must match exactly, capitals included)`);
    }
    if (b.type === 'heading') {
      if (slide && !slide.blocks.length) bad(`${at}: heading right after another heading leaves an empty slide`);
      slides.push(slide = { title: b.text.trim(), blocks: [] });
      return;
    }
    if (!slide) slides.push(slide = { title: String(L.titleFa ?? '').trim(), blocks: [] });
    const block = { type: b.type };
    for (const f of [...fields, ...(OPTIONAL[b.type] || [])]) if (b[f] !== undefined) block[f] = String(b[f]).trim();
    slide.blocks.push(block);
  });
  if (slide && !slide.blocks.length) bad('the last heading has no blocks after it');

  if (errors.length > before) return null;
  return {
    stage: L.stage, title: L.title.trim(), titleFa: L.titleFa.trim(),
    difficulty: L.difficulty, free: L.free, slides
  };
}

/* ---------- Tests ----------
 * A test is a bank of questions plus the rules for drawing one attempt from it
 * (spec 02 / Assessment). The sizes per difficulty come from the spec's table. */
const TEST_SIZE = { D1: 4, D2: 6, D3: 8, D4: 10, D5: 12 };
const TEST_MIN_CORRECT = { D1: 3, D2: 5, D3: 6, D4: 7, D5: 9 };
const LETTERS = ['A', 'B', 'C', 'D'];
const whole = (v, min = 0) => Number.isInteger(v) && v >= min;

function compileTest({ n, file }) {
  const T = readJSON(file);
  if (!T) return null;
  const bad = (msg) => fail(file, msg);
  const before = errors.length;

  if (T.stage !== n) bad(`"stage" is ${JSON.stringify(T.stage)} but the folder and file name say ${n}`);
  if (!text(T.title)) bad('"title" is missing');
  if (!/^D[1-5]$/.test(T.difficulty)) bad(`"difficulty" must be D1 to D5, not ${JSON.stringify(T.difficulty)}`);
  const A = T.assessment, sel = A?.selection, bank = T.bank;
  if (!A || !sel) { bad('"assessment" with its "selection" is missing'); return null; }
  if (!Array.isArray(bank) || !bank.length) { bad('"bank" must be a list of questions'); return null; }

  // Attempt rules
  if (!whole(A.size, 1)) bad('"assessment.size" must be a whole number');
  else if (TEST_SIZE[T.difficulty] && A.size !== TEST_SIZE[T.difficulty]) bad(`"assessment.size" is ${A.size}, but ${T.difficulty} tests have ${TEST_SIZE[T.difficulty]} questions`);
  if (!whole(A.minCorrect, 1) || A.minCorrect > A.size) bad('"assessment.minCorrect" must be between 1 and the size');
  else if (TEST_MIN_CORRECT[T.difficulty] && A.minCorrect !== TEST_MIN_CORRECT[T.difficulty]) bad(`"assessment.minCorrect" is ${A.minCorrect}, but ${T.difficulty} needs ${TEST_MIN_CORRECT[T.difficulty]}`);
  if (!whole(A.minPerCategory, 1)) bad('"assessment.minPerCategory" must be a whole number');
  if (!(typeof A.minAccuracyPerCategory === 'number' && A.minAccuracyPerCategory > 0 && A.minAccuracyPerCategory <= 1)) bad('"assessment.minAccuracyPerCategory" must be a share between 0 and 1, like 0.5');
  if (!whole(A.adaptiveCount?.withoutHistory) || !whole(A.adaptiveCount?.withHistory) || A.adaptiveCount.withHistory >= A.size) bad('"assessment.adaptiveCount" needs whole numbers "withoutHistory" and "withHistory", below the size');
  const cats = sel.categories;
  if (!Array.isArray(cats) || !cats.length || cats.some((c) => !text(c)) || new Set(cats).size !== cats.length) bad('"selection.categories" must be a list of different names');
  if (!whole(sel.perCategory, 1)) bad('"selection.perCategory" must be a whole number');
  else if (Array.isArray(cats) && cats.length * sel.perCategory !== A.size) bad(`${cats.length} categories × ${sel.perCategory} questions is not the size ${A.size}`);

  // Questions
  const ids = new Set();
  bank.forEach((q, i) => {
    const at = `bank[${i}]${text(q?.id) ? ` (${q.id})` : ''}`;
    if (!text(q?.id)) bad(`${at}: "id" is missing`);
    else if (ids.has(q.id)) bad(`${at}: the id is used twice`);
    else ids.add(q.id);
    if (!cats?.includes?.(q.category)) bad(`${at}: "category" ${JSON.stringify(q.category)} is not in selection.categories`);
    if (!text(q.skill)) bad(`${at}: "skill" is missing`);
    if (!text(q.instruction)) bad(`${at}: "instruction" is missing`);
    if (!(q.prompt === null || text(q.prompt))) bad(`${at}: "prompt" must be text or null`);
    const o = q.options;
    if (!o || Object.keys(o).join() !== LETTERS.join() || LETTERS.some((k) => !text(o[k]))) bad(`${at}: "options" must be exactly A, B, C and D, each with text`);
    else if (new Set(LETTERS.map((k) => o[k].trim())).size !== 4) bad(`${at}: two options are the same`);
    if (!LETTERS.includes(q.answerKey)) bad(`${at}: "answerKey" must be A, B, C or D`);
  });
  for (const c of Array.isArray(cats) ? cats : []) {
    const have = bank.filter((q) => q.category === c).length;
    if (have < sel.perCategory) bad(`category "${c}" has ${have} questions; an attempt needs ${sel.perCategory}`);
  }
  if (!Array.isArray(A.firstAttempt) || A.firstAttempt.length !== A.size) bad('"assessment.firstAttempt" must list one question id per question in the test');
  else {
    if (new Set(A.firstAttempt).size !== A.firstAttempt.length) bad('"assessment.firstAttempt" repeats a question');
    for (const id of A.firstAttempt) if (!ids.has(id)) bad(`"assessment.firstAttempt" names ${id}, which is not in the bank`);
  }

  if (errors.length > before) return null;
  const { editorial, ...runtime } = T;
  return runtime;
}

/* ---------- Writing ---------- */

const written = { changed: 0, same: 0, removed: 0 };

function writeIfChanged(file, data) {
  const body = JSON.stringify(data) + '\n';
  if (existsSync(file) && readFileSync(file, 'utf8') === body) { written.same++; return; }
  writeFileSync(file, body);
  written.changed++;
}

function emit(kind, items, row, fields) {
  const dir = join(out, kind);
  mkdirSync(dir, { recursive: true });
  const keep = new Set(['index.json']);
  for (const item of items) {
    const name = `${pad(item.stage)}.json`;
    keep.add(name);
    writeIfChanged(join(dir, name), item);
  }
  writeIfChanged(join(dir, 'index.json'), { count: items.length, fields, rows: items.map(row) });
  for (const f of readdirSync(dir)) {
    if (!keep.has(f)) { rmSync(join(dir, f)); written.removed++; }
  }
}

/* ---------- Run ---------- */

if (!existsSync(src)) {
  console.error(`No source folder at ${src}`);
  process.exit(1);
}
const lessons = sourceFiles('lessons', 'Lesson').map(compileLesson).filter(Boolean);
const tests = sourceFiles('tests', 'Assessment').map(compileTest).filter(Boolean);

if (errors.length) {
  console.error(`${errors.length} problem${errors.length > 1 ? 's' : ''}, nothing written:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}

const gaps = (items) => items.filter((x, i) => i > 0 && x.stage !== items[i - 1].stage + 1).map((x) => x.stage);
const note = gaps(lessons).length ? ` (gaps before stage ${gaps(lessons).join(', ')})` : '';

if (checkOnly) {
  console.log(`OK: ${lessons.length} lessons${note}, ${tests.length} tests`);
} else {
  emit('lessons', lessons,
    (l) => [l.stage, l.title, l.titleFa, l.difficulty, l.free, l.slides.length],
    ['stage', 'title', 'titleFa', 'difficulty', 'free', 'slides']);
  emit('tests', tests,
    (t) => [t.stage, t.title, t.difficulty, t.assessment.size, t.bank.length],
    ['stage', 'title', 'difficulty', 'size', 'bank']);
  console.log(`Built ${lessons.length} lessons${note} and ${tests.length} tests into ${relative(process.cwd(), out) || '.'}: ` +
    `${written.changed} written, ${written.same} unchanged, ${written.removed} removed`);
}
