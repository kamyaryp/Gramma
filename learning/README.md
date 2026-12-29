# Gramma · App prototype

A clickable flow of the app: the three tabs of the bottom menu (**04 / Learning Path**, **05 / Leaderboard**, **06 / Profile**, with **07 / Avatar**) and the stage they open (**01 / Learning Slides**, **02 / Assessment**, **03 / Assessment Results**), using real lessons and tests from the database (`../db`, compiled to `../data`). Each screen covers its spec's entry variants and states, in light and dark themes.

The learning stage is read-only: slides explain a rule with examples and never ask for an answer. Checking happens in the test that follows each learning stage.

## Run it

From the repository root:

```bash
node learning/serve.mjs
```

Then open http://127.0.0.1:5173/learning/path.html, where the app starts. The server serves the whole repository, as GitHub Pages does, because the page reads its lessons from `/data`. Opening `index.html` straight from disk does not work: browsers block `fetch` from files.

On a wide screen the lesson sits in a 390 × 844 phone, with a panel beside it that switches lesson, entry variant, screen state, a failed submit and the theme. On a phone-width screen the lesson fills the screen. `?lesson=<stage>` opens a lesson directly.

| Page | What it shows |
|---|---|
| `path.html` | The Learn tab: every stage you have reached, the current one, the next three, search, and the ⋮ menu (`view=`): streak, level, performance, the map of 1,200 stages and saved stages |
| `rank.html` | The Leaderboard tab: the global and daily tables, the first three, your own row, the details of your score |
| `profile.html` | The Profile tab, and the pages under it (`page=`): the charts, medals, certificate, editing the name and character, and the guide to rank effects. Learning shows here only as a summary of each track. With `user=` it is somebody's public profile |
| `verify.html` | The public check of a certificate, what its QR opens: no account, Persian or English (`l=en`), and nothing beyond what the sheet prints |
| `index.html` | The lesson, with the preview panel |
| `gallery.html` | Every page, entry variant and state side by side |
| `system.html` | The design system, read live from `styles.css`: colours with contrast, type, spacing, components |
| `DESIGN.md` | The written design system: why each choice was made |
| `test.html` | The stage test: one question per screen, the answer circled in pen, exit confirm, loading, offline and hand-in states |
| `results.html` | The results: the badge and verdict, the score and its bar, answers right, time, attempt, record, and every answer next to the right one |
| `db.js` | Reads the database: one request per lesson or test, cached, next lesson prefetched |
| `demo.js` | Sample lessons and tests for stages the database does not have yet (48, 97 and 98 have their own; the rest borrow the text of one of the first five) |
| `exam.js` | The test rules: drawing an attempt, grading, the score, and attempts kept in this browser |
| `app-data.js` | What the three tabs know: the sample accounts, your own from this browser's attempts, the stage list and the two tables |
| `track.js` | What belongs to one learning track: its streak, level, performance and map, and its summary on the profile. A second track adds a line to `TRACKS` in `app-data.js` |
| `cert.js` | The certificate: the drawing (Persian and English), its ID with a check character, the PNG and PDF, and the LinkedIn link |
| `qr.js` | Text to QR code, for the certificate |
| `avatar.js` | The five characters, their tiers and rank effects, the medals, the podium and the streak's fire, drawn in code on a canvas in the same dither as the state icons |
| `fresh.js` | Reloads a page left from before the last push: when it opens, when it comes back to the front, and every half minute while it is in view |
| `shell.js` | What the pages share: the state icons, the toast, the bottom sheet, the ⋮ menu, the bottom menu, the theme, the phone frame and moving between pages |
| `assets/states/` | The pixel state icons, light and dark; `source/` holds their pixelfx effects and the script that builds them |

The pages link their CSS and scripts with a version (`styles.css?v=20261231d`), so a browser never mixes a cached old file with a new one. When you change any of them, change the number in all nine HTML files. `fresh.js` uses the same number: when a page opens from the browser's cache, or its tab comes back to the front, and the site already has a newer one, it reloads once by itself (never in the middle of a test). The gallery adds the number to the address of its frames, which the browser would otherwise keep.

## The design in one paragraph

The examples are written on a ruled notebook page, like a dictation notebook (دفتر دیکته). The story lines that lead into each example sit on the same rules, a straight orange pen line goes under the point of the rule, and each sentence's translation sits on the next line. Each element starts where the eye just stopped: the Persian text ends on the left, so the English sentence starts on the left; the sentence ends on the right, so its translation starts on the right. When a slide arrives the pen lines draw themselves in.

The test continues the notebook: the sentence is written on a ruled page with a blank, and choosing an option circles its letter in orange pen and writes the word into the blank. The results page opens with a pixel badge (the teacher's tick on a notebook page, a gold star sticker, the strapped notebook, a graduation cap, or the eraser rubbing out a red cross for a fail), then a score card with the score counting up, one bar for the 1000 points and four figures, then the marked exercise, each answer opening to your choice on a red line and the right one on a green line.

The state screens (lesson done, errors, offline, access expired, the uncertain hand-in, leaving the test, and every loading screen) and the results open with 128px pixel icons from the notebook's world (pages, the teacher's pen, a pencil and eraser, a strapped notebook), made with [pixelfx](https://github.com/patch-gg/pixelfx) (MIT). Each is a machined-looking dither object with light running through its grooves, neutral grey paper with its subject in one of the app's colours: it dissolves in once, then loops gently.

## The flow, and what in it is real

Path → lesson → test → results → path, with the leaderboard and the profile one tap away. Closing a lesson, a test or a result returns to its stage on the path; "مرحله بعد" returns there with the next stage opened.

- **Sample accounts** (`u=`) fill the app, so each state can be seen. A plain address opens the one picked last, or رها. Switch them, and the theme, with the button at the top of the profile, or in the panel beside the phone.

  | `u=` | State | Stages |
  |---|---|---|
  | `raha` | An active learner, the specs' own example: rank 87 | 96 |
  | `fresh` | Nothing done yet | 0 |
  | `start` | Failed the current test | 2 |
  | `free` | The free stages are over | 5 |
  | `half` | Halfway through a lesson, a long name, many saved stages | 47 |
  | `mid` | The streak is lost, no points today | 412 |
  | `expired` | The subscription has ended | 689 |
  | `top` | First in the world | 1,168 |
  | `last` | One stage from the end | 1,199 |
  | `done` | Everything passed, with the certificate | 1,200 |

  They are alive: a pass opens the next stage, adds to the score and shows in both tables; a fail, a saved stage and a half-read lesson are kept too. All of it lasts for the visit (`sessionStorage`), and «شروع دوباره نمونه‌ها» clears it.
- **پیشرفت خودم** (`u=me`) is you: the same things, worked out from what you really did in this browser (`localStorage`).
- **Sample content:** stages 1 to 5, the free ones, come from the database. Every other stage has a sample title and opens sample text (`demo.js`), not checked by the content team; when the text is another stage's, the lesson says so. The rivals, their scores and medals are samples too.
- **Not built:** subscription (page 09) and settings (page 10; its place holds the sample accounts for now). Their buttons say what the app would open.
- **The certificate** is real up to the server: the names, the ID, the QR, the PDF and the PNG all work. Without a server, a certificate is known only in the browser that issued it, so on another phone its QR says "not found". The sample, [GRM-7K4M-9Q29](https://kamyaryp.github.io/Gramma/learning/verify.html?id=GRM-7K4M-9Q29), checks out anywhere.

## The test and the score

The whole flow runs in the browser: **شروع آزمون** on the last slide opens `test.html`, handing in opens `results.html` for that attempt, and **تلاش دوباره** starts a new one. Attempts are kept in this browser, so retries really get new questions and shuffled options, and today's attempt count really lowers the score. The preview panel on the test page can clear them.

The score is out of 1,000: 800 for accuracy and 200 for speed, times the attempt coefficient (1, 0.9, 0.8, 0.7, 0.6). The spec gives one point of the speed curve (10 seconds a question = 160); the straight line from 5 seconds (200) to 30 seconds (0) through it is this prototype's assumption, in `exam.js`, until the real formula is set. Daily and global rankings come from the server and are not shown.

## Writing lessons and tests

Lessons and tests are JSON files in `db/lessons/` and `db/tests/`. See `db/README.md` for the formats and how to build them.
