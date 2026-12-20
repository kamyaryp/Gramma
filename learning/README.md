# Gramma · Learning slides prototype

A clickable version of spec **01 / Learning Slides**, showing real lessons from the lesson database (`../db`, compiled to `../data`). It covers the four entry variants (V1–V4) and the screen states (S1–S9, plus S7b for a failed submit), in light and dark themes.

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
| `db.js` | Reads the lesson database: one request per lesson, cached, next lesson prefetched |

## The design in one paragraph

The examples are written on a ruled notebook page, like a dictation notebook (دفتر دیکته). The story lines that lead into each example sit on the same rules, a straight orange pen line goes under the point of the rule, and each sentence's translation sits on the next line. Each element starts where the eye just stopped: the Persian text ends on the left, so the English sentence starts on the left; the sentence ends on the right, so its translation starts on the right. When a slide arrives the pen lines draw themselves in.

## Writing lessons

Lessons are JSON files in `db/lessons/`. See `db/README.md` for the format and how to build them.
