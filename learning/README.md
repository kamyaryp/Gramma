# Gramma · Learning slides prototype

A clickable version of spec **01 / Learning Slides**: three sample lessons (D1, D3, D5), the four entry variants (V1–V4) and the screen states (S1–S9, plus S7b for a failed submit), in light and dark themes.

The learning stage is read-only: slides explain a rule with examples and never ask for an answer. Checking happens in the test that follows each learning stage.

## Run it

From the repository root:

```bash
node learning/serve.mjs
```

Then open http://127.0.0.1:5173/. On a wide screen the lesson sits in a 390 × 844 phone, with a panel beside it that switches lesson, entry variant, screen state, a failed submit and the theme. On a phone-width screen the lesson fills the screen.

| Page | What it shows |
|---|---|
| `index.html` | The lesson, with the preview panel |
| `gallery.html` | Every entry variant and state side by side |
| `system.html` | The design system, read live from `styles.css`: colours with contrast, type, spacing, components |
| `DESIGN.md` | The written design system: why each choice was made |

## The design in one paragraph

The examples are written on a ruled notebook page, like a dictation notebook (دفتر دیکته) a teacher marks. A curved wavy red line goes under a mistake, a straight orange line under the point of the rule, and a cross, tick or short Persian label sits in the margin. Each element starts where the eye just stopped: the Persian rule ends on the left, so the English sentence starts on the left; the sentence ends on the right, so its translation starts on the right. When a slide arrives the marks draw themselves in.

## Writing lessons

Lessons live in `lessons.js`. Inside an English sentence:

| Markup | Drawn as |
|---|---|
| `**words**` | the point of the rule: straight orange line |
| `~~words~~` | the mistake: curved wavy red line |

Summary patterns put the part the learner fills in between brackets, drawn as a dashed slot: `'Would you mind [فعل]ing …?'`. See the comment at the top of `lessons.js` for example styles and translations.
