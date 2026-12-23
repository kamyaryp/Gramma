# Gramma · Learning, test and results prototype

A clickable version of specs **01 / Learning Slides**, **02 / Assessment** and **03 / Assessment Results**, using real lessons and tests from the database (`../db`, compiled to `../data`). Each screen covers its spec's entry variants and states, in light and dark themes.

The learning stage is read-only: slides explain a rule with examples and never ask for an answer. Checking happens in the test that follows each learning stage.

## Run it

From the repository root:

```bash
node learning/serve.mjs
```

Then open http://127.0.0.1:5173/learning/. The server serves the whole repository, as GitHub Pages does, because the page reads its lessons from `/data`. Opening `index.html` straight from disk does not work: browsers block `fetch` from files.

On a wide screen the lesson sits in a 390 × 844 phone, with a panel beside it that switches lesson, entry variant, screen state, a failed submit and the theme. On a phone-width screen the lesson fills the screen. `?lesson=<stage>` opens a lesson directly.

| Page | What it shows |
|---|---|
| `index.html` | The lesson, with the preview panel |
| `gallery.html` | Every slide of lesson 1, every entry variant and state side by side |
| `system.html` | The design system, read live from `styles.css`: colours with contrast, type, spacing, components |
| `DESIGN.md` | The written design system: why each choice was made |
| `test.html` | The stage test: one question per screen, the answer circled in pen, exit confirm, loading, offline and hand-in states |
| `results.html` | The results: the badge and verdict, the score and its bar, answers right, time, attempt, record, and every answer next to the right one |
| `db.js` | Reads the database: one request per lesson or test, cached, next lesson prefetched |
| `exam.js` | The test rules: drawing an attempt, grading, the score, and attempts kept in this browser |
| `fresh.js` | Reloads a page the browser kept from before the last push |
| `shell.js` | What the test and results pages share: the state icons, the toast, the bottom sheet, the theme, the phone frame (the lesson page uses only its state icons) |
| `assets/states/` | The pixel state icons, light and dark; `source/` holds their pixelfx effects and the script that builds them |

The pages link their CSS and scripts with a version (`styles.css?v=20261226d`), so a browser never mixes a cached old file with a new one. When you change any of them, change the number in all five HTML files. `fresh.js` uses the same number: when a page opens from the browser's cache, or its tab comes back to the front, and the site already has a newer one, it reloads once by itself (never in the middle of a test). The gallery adds the number to the address of its frames, which the browser would otherwise keep.

## The design in one paragraph

The examples are written on a ruled notebook page, like a dictation notebook (دفتر دیکته). The story lines that lead into each example sit on the same rules, a straight orange pen line goes under the point of the rule, and each sentence's translation sits on the next line. Each element starts where the eye just stopped: the Persian text ends on the left, so the English sentence starts on the left; the sentence ends on the right, so its translation starts on the right. When a slide arrives the pen lines draw themselves in.

The test continues the notebook: the sentence is written on a ruled page with a blank, and choosing an option circles its letter in orange pen and writes the word into the blank. The results page opens with a pixel badge (the teacher's tick on a notebook page, a gold star sticker, the strapped notebook, a graduation cap, or the eraser rubbing out a red cross for a fail), then a score card with the score counting up, one bar for the 1000 points and four figures, then the marked exercise, each answer opening to your choice on a red line and the right one on a green line.

The state screens (lesson done, errors, offline, access expired, the uncertain hand-in, leaving the test, and every loading screen) and the results open with 128px pixel icons from the notebook's world (pages, the teacher's pen, a pencil and eraser, a strapped notebook), made with [pixelfx](https://github.com/patch-gg/pixelfx) (MIT). Each is a machined-looking dither object with light running through its grooves, neutral grey paper with its subject in one of the app's colours: it dissolves in once, then loops gently.

## The test and the score

The whole flow runs in the browser: **شروع آزمون** on the last slide opens `test.html`, handing in opens `results.html` for that attempt, and **تلاش دوباره** starts a new one. Attempts are kept in this browser (`localStorage`), so retries really get new questions and shuffled options, and today's attempt count really lowers the score. The preview panel on the test page can clear them.

The score is out of 1,000: 800 for accuracy and 200 for speed, times the attempt coefficient (1, 0.9, 0.8, 0.7, 0.6). The spec gives one point of the speed curve (10 seconds a question = 160); the straight line from 5 seconds (200) to 30 seconds (0) through it is this prototype's assumption, in `exam.js`, until the real formula is set. Daily and global rankings come from the server and are not shown.

## Writing lessons and tests

Lessons and tests are JSON files in `db/lessons/` and `db/tests/`. See `db/README.md` for the formats and how to build them.
