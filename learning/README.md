# Gramma · Learning slides prototype

A clickable version of spec **01 / Learning Slides**: three sample lessons (D1, D3, D5), the four entry variants (V1–V4) and the nine screen states (S1–S9), in light and dark themes based on the Aonnoy Sengupta colour reference.

Run it from this folder:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. The panel on the left switches lesson, entry variant, screen state and test conditions (offline, failed request, expired subscription, dark theme).

## Slide example styles

| Style | Figma component | Used for |
|---|---|---|
| Default | `Learn / Example · Style=Default` | One sentence, structure in **bold**, Persian translation |
| Labeled | `Learn / Example · Style=Labeled` | Two or three labelled sentences (formal/informal, before/after) |
| Validation | `Learn / Example · Style=Validation` | An incorrect and a correct sentence |

## Validation underline (`.fix-mark`)

There is one underline style, used in validation slides only. Both verdicts share the same shape; only the colour changes.

| Property | Value |
|---|---|
| Line | straight (`solid`), no wavy or zigzag variant |
| Thickness | 2px |
| Offset | 6px below the baseline, `skip-ink: none` |
| Weight of marked phrase | Bold (700) |
| Incorrect | `--mark-wrong` · light `#DD2828`, dark `#F07563` |
| Correct | `--mark-right` · light `#237840`, dark `#5CC28C` |

The light-theme colours are the exact colours of the Figma ✕ / ✓ icons, so the icon and underline always match. The icon is the cue that does not depend on colour. In content, wrap the changing phrase in `<u>` inside a `verdict` row (see `lessons.js`).
