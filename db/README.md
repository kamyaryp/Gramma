# Lesson and test database

The lessons and tests are written here, one JSON file per stage. `db/build.mjs` checks them and compiles them into `data/`, which is what the app reads.

```
db/lessons/1/Gramma-Stage-001-Lesson.json   written by the content team
db/tests/1/Gramma-Stage-001-Assessment.json written by the content team
        │
        │  node db/build.mjs
        ▼
data/lessons/index.json   one row per lesson
data/lessons/0001.json    one file per lesson, split into slides
data/tests/index.json     one row per test
data/tests/0001.json      one file per test
```

## Adding or changing a lesson

1. Put the file in `db/lessons/<stage>/Gramma-Stage-<stage>-Lesson.json`, with the stage padded to three digits in the file name (`db/lessons/12/Gramma-Stage-012-Lesson.json`).
2. From the repository root run:

   ```bash
   node db/build.mjs
   ```

3. Commit both the source file and the changed files in `data/`.

The build refuses to write anything while any file has a problem and lists each one with its file and block, for example `lesson[3]: highlight "i am" is not in "I am ready."`. Run `node db/build.mjs --check` to check without writing.

To build straight from the content team's folder instead of `db/`: `node db/build.mjs --src D:\Gramma\DB`.

## Lesson format

```json
{
  "stage": 1,
  "title": "I am / You are",
  "titleFa": "من آماده‌ام، تو آماده‌ای",
  "difficulty": "D1",
  "free": true,
  "objective": "…",
  "lesson": [ …blocks… ],
  "editorial": { … }
}
```

| Field | Rule |
|---|---|
| `stage` | Whole number, the same as the folder and file name |
| `title` | English lesson name, shown in the header |
| `titleFa` | Persian lesson name, the title of the first slide |
| `difficulty` | `D1` to `D5` |
| `free` | `true` for free lessons, `false` for lessons that need a subscription |
| `objective`, `editorial` | Notes for the content team. Not copied to `data/` and never sent to the app |

Blocks, in reading order:

| `type` | Fields | Shown as |
|---|---|---|
| `context` | `text` | A line of story in Persian on the notebook page, leading into the next example |
| `example` | `example`, `highlight`, `translation` | The English sentence on the notebook page with `highlight` underlined by the orange pen, and its Persian translation on the next line. `highlight` must appear in `example` exactly, capitals included |
| | optional `mark`: `"right"` or `"wrong"` | Shows the example as a correct form (green line under `highlight`, green tick in the margin) or a mistake (red wavy line, red cross). A `wrong` example may leave out `translation` |
| `heading` | `text` | Starts a new slide; the text is the slide's title |
| `explanation` | `text` | A paragraph on the paper |
| `rule` | `text` | The rule to remember, written on a slip a shade darker than the paper |

Every `heading` starts a slide, and the blocks before the first heading make the opening slide under `titleFa`. Lesson 1 has three headings, so it has four slides. English words inside Persian text need no markup: the app keeps them in their own direction.

## Why it is built this way

- **One file per lesson.** Opening a lesson costs one small request (lesson 1 is 2 KB, under 1 KB gzipped), the same with 10 lessons or 1,200. The app caches each file for the session, loads the next lesson in idle time, and never downloads all of them.
- **A small index.** `index.json` stores its rows as arrays under one list of field names, so 1,200 lessons take about 100 KB before gzip. Only the lesson list needs it, never the lesson screen.
- **Checked before it ships.** A wrong highlight, a missing translation or a mistyped block type stops the build instead of reaching a learner. Checking 1,200 lessons takes about a second.
- **Stable output.** Files that did not change are not rewritten, and files whose source was removed are deleted, so a commit shows exactly which lessons changed.

## Tests

`db/tests/` follows the same layout: `db/tests/<stage>/Gramma-Stage-<stage>-Assessment.json`. A test is a bank of questions plus the rules for drawing one attempt from it (spec 02).

```json
{
  "stage": 1, "title": "I am / You are", "difficulty": "D1",
  "assessment": {
    "size": 4, "minCorrect": 3, "minPerCategory": 2, "minAccuracyPerCategory": 0.5,
    "adaptiveCount": { "withoutHistory": 0, "withHistory": 1 },
    "firstAttempt": ["Q01", "Q02", "Q03", "Q04"],
    "selection": { "categories": ["I am", "You are"], "perCategory": 2, "shuffleOptionsOnRetry": true, … }
  },
  "bank": [
    { "id": "Q01", "category": "I am", "skill": "verb", "instruction": "Complete the sentence.",
      "prompt": "I ___ ready.", "options": { "A": "is", "B": "am", "C": "are", "D": "be" }, "answerKey": "B" }
  ]
}
```

| Field | Rule the build checks |
|---|---|
| `difficulty` | D1 to D5; `size` and `minCorrect` must match the spec's table (D1: 4 and 3, D2: 6 and 5, D3: 8 and 6, D4: 10 and 7, D5: 12 and 9) |
| `selection.categories` × `perCategory` | equals `size`, and every category has at least `perCategory` questions in the bank |
| `firstAttempt` | one id per question in the test, all in the bank, none twice. A learner with no history gets exactly these |
| `bank[].id` | unique |
| `bank[].category` | one of `selection.categories` |
| `bank[].instruction`, `skill` | present |
| `bank[].prompt` | text or `null`. `___` marks the blank the chosen option fills; `tired / I / am` (with spaces round the slashes) is shown as words to put in order; anything else is a sentence the question is about, and `The bag is light. → ___ light.` asks for the second sentence; `null` means the instruction is the question |
| `bank[].options` | exactly A, B, C and D, each with text, no two the same |
| `bank[].answerKey` | A, B, C or D |

How an attempt is drawn and graded lives in `learning/exam.js`: the first attempt is `firstAttempt`; later ones take `perCategory` questions per category (unseen first, then the least recently seen, avoiding two with the same correct sentence), swap one for the weakest skill of the weaker category, alternate the categories and shuffle the options. A pass needs `minCorrect` overall and `minAccuracyPerCategory` in every category. In the app the server does this and the answer keys never reach the phone.
