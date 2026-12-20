# Lesson and test database

The lessons and tests are written here, one JSON file per stage. `db/build.mjs` checks them and compiles them into `data/`, which is what the app reads.

```
db/lessons/1/Gramma-Stage-001-Lesson.json   written by the content team
db/tests/1/Gramma-Stage-001-Test.json       (when tests are added)
        │
        │  node db/build.mjs
        ▼
data/lessons/index.json   one row per lesson
data/lessons/0001.json    one file per lesson, split into slides
data/tests/…              the same for tests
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

`db/tests/` follows the same layout (`db/tests/<stage>/Gramma-Stage-<stage>-Test.json`). The test format is not settled yet, so for now the build only checks the stage number and drops `editorial`. Add field checks to `compileTest` in `build.mjs` when the first test file arrives.
