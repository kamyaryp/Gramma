---
name: Gramma app
mode: operate
north_star: The Dictation Notebook (دفتر دیکته)
colors:
  light:
    bg: "#ECE8E1"
    card: "#FFFFFF"
    ruled: "#EBE7DF"
    margin-line: "#F0C4BD"
    line: "#D6D1C8"
    fg: "#141311"
    ink: "#232323"
    body: "#4A4740"
    mut: "#625D55"
    flare: "#FF5B1F"
    flare-hover: "#F04F14"
    on-flare: "#FFFFFF"
    rule-bg: "fg 5% on bg"
    wrong: "#C03221"
    right: "#1E7A46"
  dark:
    bg: "#0E0D0C"
    card: "#141311"
    ruled: "#221F1D"
    margin-line: "#4A2620"
    line: "#2A2826"
    fg: "#ECE8E1"
    ink: "#ECE8E1"
    body: "#B9B4A9"
    mut: "#8F8A81"
    flare: "#FF5B1F"
    flare-hover: "#FF6D36"
    on-flare: "#FFFFFF"
    rule-bg: "fg 7% on bg"
    wrong: "#FF8A78"
    right: "#6FD39A"
typography:
  families:
    fa: Darbareh (darbarehFaNum), commercial licence
    en: Geist, SIL OFL
    mono: Geist Mono, SIL OFL (preview panel codes only, never in the lesson)
  roles:
    caption: { size: 13px, line: 18px }
    small: { size: 14px, line: 22px }
    body: { size: 16px, line: 26px }
    title: { size: 18px, line: 22px }
    example: { size: 20px, line: 26px }
    headline: { size: 24px, line: 32px }
    display: { size: 48px, line: 56px }   # the score on the results page only
spacing: { s-1: 4px, s-2: 8px, s-3: 12px, s-4: 16px, s-5: 24px, s-6: 32px, s-7: 48px, gutter: 16px }
rounded: { md: 12px, lg: 16px, pill: 999px, screen: 48px }
motion: { dur-1: 150ms, dur-2: 260ms, ease-out: "cubic-bezier(0.16, 1, 0.3, 1)" }
touch: { hit: 44px, button: 56px, edge: 20px }   # edge = screen 48 - button radius 28: footer inset that keeps pills concentric with the screen corners
notebook: { rule-h: 40px, margin-w: 56px, mark-w: 2.5px, mark-band: 6px, mark-drop: 6px, marks: "straight lines, one geometry: --flare (point), --right (correct), --wrong (mistake)" }
device: { width: 390px, height: 844px }
components: [lesson-head, segments, rule, rule-box, page, entry, margin, ctx, key, ok, err, gloss, notice, px-icon, lesson-foot, btn, btn-back, foot-error, toast, head-count, blank, opt, ring, sheet, verdict, badge, score, meter, stats, ans, tabbar, tab-head, menu, switch, stg, card, tile, gauge, track, line, rk, mybar, podium, map, chart, figure, portrait, medal]
state-icons: { tool: pixelfx, style: "ordered dither, neutral paper + one coloured subject", frame: 128px, shown: 128px, fps: 30, intro: 24 frames, loop: 72 frames, files: "assets/states/<name>-<light|dark>.png", source: assets/states/source, names: [done, error, offline, locked, question, exit, retry, star, course, fetch, lesson, test, saved, search, rank] }
map: { light: ["#FFC3A6", "#FF8F5E", "#E84A10", "#8A2B06"], dark: ["#6B2A10", "#B8410F", "#FF6A30", "#FFC3A6"], steps: "record under 700, 800, 900, and from 900" }
---

# Gramma: design system

Source of truth for tokens is `styles.css`; the live reference is `system.html`, which reads every value from that file. This document explains the choices. Measurements come from the Figma MVP (file `9KAFwJ4g0faiTipUuzjZju`, node 53:2121); the palette from the reference board (node 44:2133).

## Overview

**North Star: The Dictation Notebook (دفتر دیکته).** Every Iranian learner knows the notebook a teacher marks in red: ruled lines, a pink margin, a red line under a mistake, a tick in the margin. The lesson's examples are written on that page, and the teacher's marks carry the grammar. Everything outside the page (header, rule text, buttons) stays quiet paper and ink.

**Mode: Operate.** The learner is working through a lesson, not being sold to. Ambition lives in one place, the page and its marks; the rest is precise and familiar.

**The learning stage is read-only.** Slides explain a rule with examples and never ask for an answer. Checking happens in the test that follows each learning stage, so marks are shown at once.

**The reading path (the core layout rule).** Persian reads right to left, English left to right, and both are on every slide. Each element starts where the eye just stopped:

1. The Persian rule ends on the left, so the English sentence starts on the left, after the margin.
2. The English sentence ends on the right, so its Persian translation starts on the right.
3. The translation ends on the left, where the next margin mark and sentence begin.

The eye never has to sweep back across the screen to find the next thing. This replaced card boxes with labels, marks and translations at mixed edges, which made people hunt.

## Colors

Three families, each with one job.

- **Paper and ink.** `bg` is the paper the screen sits on, `card` is the notebook page, `ruled` and `margin-line` draw the notebook. Text steps down from `fg` (headings) through `ink` (English sentences) and `body` (Persian text) to `mut` (labels). All text tokens pass 4.5:1 where they sit, in both themes.
- **The pen (`flare`).** Orange marks three things: the primary button, the current progress segment and the straight line under the point of each rule. Nothing decorative is orange.
- **Red and green ink.** `wrong` draws the cross in the margin and the straight line under the mistake; `right` draws the tick and the straight line under the correct form. The line under the words is always the same colour as the icon beside it, and the icon's shape (cross or tick) carries the meaning for anyone who can't tell the colours apart. The error icons use the same red.
- **Paper tints.** `rule-bg` is the slip the rule to remember is written on, one step darker than the paper.

Known exception: white text on `flare` is 3.1:1. Kept from Figma by owner decision.

## Typography

Six fixed roles for the lesson and test, plus one figure size used only on the results page (no fluid sizes: this is a tool used on one phone width).

| Role | Size / line | Used for |
|---|---|---|
| display | 48 / 56, weight 600 | the score out of 1000 (results only) |
| headline | 24 / 32, weight 600 | slide title, notice title |
| example | 20 / 40 on the page | English example sentences (one per rule), button labels |
| title | 18 / 22 | lesson name, text button |
| body | 16 / 26 (40 on the page) | explanations, the rule, translations, story lines, notice text |
| small | 14 / 22 | toast, submit error |
| caption | 13 / 18 | lesson number, margin labels (13 is the smallest size Persian stays legible) |

Darbareh sets all Persian, always with zero letter spacing (tracking pulls joined letters apart) and headings at 600, not 700: hierarchy comes from size and colour. Geist sets English sentences with slight negative tracking. On the notebook page every line, English or Persian, sits on a 40px rule, so wrapped sentences and translations share one rhythm. Margin labels are short Persian words (رسمی، خودمونی، کوتاه، بلند); English only when the label is itself an English word (good, bad). Running text is capped near 60 characters.

## Layout

The lesson is a single column inside a 390 × 844 phone. On a real phone (under 600px wide) it fills the screen; wider, it sits in a drawn phone on a contrasting stage, scaled to fit the window height.

Vertical order: header 58 → progress (12 above, 24 below) → the slide's blocks in the lesson's order → footer, both bars on glass over the scroller. The slide title opens the first paper group; explanations and the rule sit on the paper, story lines and examples on the notebook page. Groups are 24 apart; on the paper 8 between title and text, 12 between paragraphs, 16 above the rule slip.

The notebook page: a 56px margin on the left (where English lines start), a pink margin line, rules every 40px between the lines (none above the first or under the last). Each entry is a row: margin mark or label, then the English sentence, then its translation on the next rule. A translation shared by all sentences comes last. Because sentences in a wrong/right pair start at the same edge in the same font, the changed words fall directly under each other.

Direction: chrome that encodes order (progress, previous / next) runs left to right, so forward is right everywhere: the Next button, ArrowRight, swipe left, and the slide entering from the right.

## Elevation & Depth

One shadow, `--shadow`, used on the notebook page, the options, the results score card and answer sheet, and the sheet. Everything else is flat and separated by space or a 1px `line`. The fixed bars, top and bottom, are glass: `glass` (the paper at 76%) over a 20px blur, with no line at their edges. The content scrolls behind them and behind the status bar. Text on glass is `fg` or `body`, never `mut`: `body` keeps 4.5:1 on it over the darkest and the lightest thing in the app. Without `backdrop-filter`, or with reduced transparency asked for, the bars are solid paper. No scroll bar shows anywhere beside or inside the app. The drawn phone uses its own bezel shadow, outside the product.

## Shapes

Bigger surfaces get bigger corners: `md` 12 for the rule slip, toast and controls, `lg` 16 for the notebook page and options; the results score card is 20, concentric with its 12px inner cards. Buttons are pills: the 56px buttons, the round back arrow, the round icon buttons in the header, the filter and its segments. Progress segments are pills too.

Pills are concentric with the screen. The screen's corners are 48 (`screen-r`) and a 56px pill's are 28, so the footer and the sheet keep their buttons `edge` = 48 − 28 = 20 from the sides and the bottom: the bottom button's ends run parallel to the screen's corners.

## Components

- **Header.** Close on the left, bookmark on the right (44px round targets), the English lesson name centred with "Lesson n" under it as a subtitle, never a label above it. While the lesson loads, "Lesson n" stands alone, centred. The header sits on the 16px gutter, like the progress under it: the round targets start and end where the progress does, and the title is centred between them. Disabled icons go muted, half strength and not-allowed.
- **Progress.** One 4px pen line per slide on a `line` track: seen in `body` graphite, current in `flare`, upcoming track only. Fills left to right. Moving forward (and arriving) draws the current line left to right, like the pen line under the point of a rule; going back or re-rendering does not replay it.
- **Rule.** Persian title (headline) and the explanation paragraphs (body), right-aligned on the paper. The `rule` block, the sentence to remember, is written in 600 weight on a slip of `rule-bg` (12 / 16 padding, `md` corners): no side bar and no colour, the orange pen stays for the examples. English words inside Persian text are isolated (`<bdi lang="en">`) so they keep their direction.
- **Notebook page.** The one bold element. Consecutive `context` and `example` blocks share one page: a story line in muted Persian, then the English sentence with its translation on the next rule.
- **The teacher's marks.** An example's `highlight` gets one of three marks, all with the same geometry (weight 650, a 2.5px stroke centred in a 6px band, dropped 6px below the words so it lands just above the 40px rule): the orange pen line (`.key`) for the point of the rule; with `"mark": "right"` a green line (`.ok`) and a green tick in the margin; with `"mark": "wrong"` a red line (`.err`) and a red cross. All survive line breaks. When a slide arrives the lines draw left to right and the margin marks land after them (about 0.7s in all); re-rendering the same slide does not replay it; reduced motion shows the final marks at once.
- **Notice.** Completion, load error, offline, access expired. Each is centred and opens with a pixel state icon (`px-icon`, made with pixelfx): 128px frames shown at 128px, one cell to a pixel, with `image-rendering: pixelated`, the same size on every notice and on the results, and every drawing scaled to the same box in its frame (about 92 of the 128 cells), with a light and a dark version. Each looks machined rather than drawn: parts with chamfered edges, a visible thickness, seams and screws, and grooves with light running through them, shaded as 3D volumes and printed in ordered (Bayer) dither, half neutral and half coloured. The paper and anything that only sets the scene is neutral, four tones of the warm grey `line` family (#d6d1c8); the one thing the state is about is coloured, four tones of an app colour (green tick; red tear, broken line and eraser pencil; flare orange question mark, exit pencil, padlock, reader bar, notebook cover and clipboard; gold star, cap board and tassel), each with a pale core tone for the light in its grooves; light from the top left, no outlines, nothing loose around the shape, and parts in front casting a shadow on the page behind. The page is a thin slate with binding holes, a margin line, a heading with status marks, ruled rows of words, a bar code and a folded corner. On the dark theme the light is printed (brighter, denser, paler); on the light theme the shadow is inked (darker, denser, deeper), the paper in the pale half of its ramp and the front parts in the deep half. It dissolves in once through the dither matrix (0.8s, the main part a beat after the page), then loops every 2.4s: the light swings to and fro so the dither moves across the volumes, light runs along the grooves, it bobs a pixel, and its own small act plays. Every icon comes from the app's own world, the dictation notebook, the teacher's pen, the pencil and its eraser, never a generic symbol. Done is the teacher's tick, a machined bar, across a notebook page (a line of light reads down the page, the tick glints); error the page broken in two by a red fracture (rows by the break slip sideways, chips float, the halves drift apart and back); offline a big signal on the page, a red source and three arcs, broken across, its far side slipped, grey and coming apart (pings leave the source and die at the break); locked the notebook, hard cover, title plate and strap, shut with a smart lock (a ring of light turns round its keyhole; the lock is tried, shakes and holds); unsure (the test's uncertain hand-in) a question mark over the handed-in page (it hops); exit a hexagonal pencil lifted off a half-written test page (it hovers); retry (a failed test) a red pencil standing point up beside a small grey cross on the page: it comes over, its eraser scrubs the cross until it crumbles, it moves off and the cross comes back (the pencil stays steeper than the cross's arms and in another colour, so the two never read as one big cross); star a star cut in two tiers of facets on the page (it spins round, its facets catching the light, and sparkles); course a graduation cap, light let in round the rim of its gold board, traces running to the button, a ribbed crown (the tassel swings, a glint runs off it). Reduced motion shows the settled first loop frame, still. Titles 600.
- **Footer.** A round back arrow (56) on the left, always present (disabled on the first slide) so the primary button never changes width; the primary button fills the rest; an optional text button under them (start the test). When the lesson is done the same arrow, in the same place, goes back to the stage (its accessible name says so). Labels are always one line: a pair is two equal halves unless a label needs more room, and where both cannot fit (very narrow phones) the pair stacks, primary on top. Submit errors appear directly above the buttons that fix them. Disabled buttons change fill, ink and cursor (`disabled-bg`, `disabled-ink`, not-allowed), never opacity alone. While submitting, the primary stays orange with a spinner and a progress cursor: it is still the main action, just working.
- **Toast.** Short confirmation inside the phone, above the footer, for 2.6 seconds.
- **Waiting.** No skeletons: loading a lesson, a test or a result is laid out like the other state screens (icon, title, "چند لحظه صبر کن."), with no buttons, each with its own icon: the open notebook turning its leaves ("در حال بارگذاری درس…"), the clipboard whose four questions slide off and new ones slide in ("در حال آماده کردن آزمون…"), and the reader bar gliding down the test page and back, marking each answer it passes ("در حال دریافت نتیجه…"). It appears after 200ms, so a quick load never flashes it.

### Test (spec 02)

- **Header.** The lesson header with the bookmark cell replaced by the counter "۲/۴" (small, muted, ending on the 16px gutter with the progress); both side cells widen to 56 so the title stays centred. Progress: answered questions graphite, the current one orange, never right or wrong.
- **Question.** The English instruction at the left, in `body` grey; when there is no sentence it is the question itself, in 600 at the example size. The sentence sits on a notebook page; its blank is an empty pen line in `line` grey with the same geometry as the teacher's marks, and choosing writes the word into it on the orange pen line. Word-order prompts show their words apart, with muted slashes.
- **Options.** Four white rows on the paper, A to D, left to right, 56 high, `lg` corners. The native radio covers the whole row. The chosen row gets a 2px orange frame and its letter is circled by hand in orange pen (`.ring`): one line, once round, its two ends meeting and never running over each other. It draws itself in over 640ms, then stays alive like hand-drawn animation: three drawings of the same circle flip five times a second. With reduced motion it is simply there, still. Keys A–D or 1–4 choose, Enter goes on.
- **Footer.** One primary button, disabled until something is chosen: "بعدی", "پایان آزمون" on the last question, busy while an answer or the test is handed in. Offline, the message sits above it.
- **Sheet.** Leaving asks first, in a bottom sheet inside the phone over a scrim: the safe action ("ادامهٔ آزمون") is the orange one and is what Escape and the scrim do. The screen behind is inert and focus comes back where it was. Motion: the sheet rises from the bottom edge on the soft deceleration iOS sheets use (520ms, `cubic-bezier(0.32, 0.72, 0, 1)`), the scrim fading in under it, and its title, text and buttons follow 110, 160 and 210ms behind, rising 12px. A grab handle sits on top; the sheet follows a drag down (with a little resistance upward), the scrim fading with it, and closes past a third of its height or on a flick, otherwise it springs back. Closing is faster than opening: it slides back down in 280ms on an ease-in from wherever it is. Reduced motion skips all of it.

### Results (spec 03)

Two blocks above the answers, with no hand-drawn marks: the verdict carries the colour, the score card is quiet.

- **Verdict.** Centred, the hero: a 128px pixel badge with nothing behind it. The gold star for every answer right, the gold graduation cap when the course is finished, the notebook strapped shut with an orange lock when the free lessons end, the teacher's green tick for any other pass, the red pencil rubbing out the cross for a fail. Under it the result title (headline, always one line) and one short line, never two, down to 320 wide: what opens next, what the record does, or how many were right for a fail (the count is in the score card anyway). Full-page messages (loading, connection, unsure) may use two lines, never three. Why an attempt failed is not explained here: the answers below show it.
- **Score card.** One white card. "امتیاز (از ۱۰۰۰)" at the start, "جزئیات" as a small chip in the opposite corner. Under them, centred, the score alone (48/56 `display`), counting up from zero with the bar, and one bar 1000 points wide that fills from the start: accuracy points in graphite, speed points in the orange pen, after the attempt factor; a key under it, accuracy below the bar's start and speed below its end, each name tight to its swatch, plus the factor on its own line when it is below 1. Then four figures two by two, each on an inner card in the paper colour, label over value, no hairlines. The corners are concentric: inner 12 + the 8 between them = outer 20 (the chip in the corner too): answers right, total time, attempt today and the record for this stage (with the gain in green beside it when this attempt beats it). Each card is two lines, never three.
- **Answers.** A white card per question, 8 apart: number, tick or cross, the sentence beside it on one line. The icon alone says right or wrong; its shape differs as well as its colour, and screen readers still get the word. A card opens (its one grid row grows, 380ms) to show the whole question and an inner card in the paper colour, concentric like the score card (12 + 8 = 20): the instruction and one row per sentence, the Persian label at the right and the English sentence from the left on the same line, the choice on the red line if wrong and the right answer on the green line (once, when they are the same), then, on a wrong answer only, "مرور آموزش". The rows have no hover state. One card is open at a time: opening one closes the other. The tapped card stays where it is, and if it would run past the bottom the page glides up with the opening, just enough to show all of it.
- **Footer.** By result: next stage or continue for a pass, with "بهبود رکورد" as text; "تلاش دوباره" for a fail, with "مرور آموزش" as text.

### The three tabs (specs 04, 05, 06, 07)

The bottom menu is the only navigation: یادگیری, رتبه‌بندی, پروفایل. The other tabs have line icons; the current one is the same drawing solid, in ink, and its text gets heavier. Nothing sits behind it. Lessons, tests and results hide the menu; a page under the path or the profile keeps it, and a public profile, reached from the table, keeps رتبه‌بندی lit.

- **Made of the lesson, the test and the results.** Nothing here has a look of its own. The head is the lesson's (the way out on the left, the action on the right, the name alone between them: a tab's title never has a line under it, and what must be said is in the page) and the path's progress is its segments, one for each tier. What is yours or chosen is marked as the test marks a chosen answer: a 2px orange pen line round it, and the drawn loop round your rank. Records are answer cards, the profile opens like a result (the figure on the bare paper, name, one line, then the score card), and every button is a pill.
- **Cards.** One construction everywhere: a white card (20) holding inner cards on the paper colour (12) with 8 between them, so the corners are concentric. No dividing lines, and never a third layer. The stages on the path are the exception: a card of 32 holding its number's disc and its buttons directly (24, with 8 between), with no inner card.
- **Path.** Every stage is a card with one head: its number in a 48px disc (a pill 56 wide for three digits, 64 for four), its title, and one icon for its state at the end: green tick, orange ring for the current stage, red cross for a failed test, lock. The titles are English, so the list runs left to right, disc first, icon last, and every number on this page is in English digits. A closed title is always one line and ends in an ellipsis if it must; an open one may wrap. The corner is 32, open or closed: the disc and the pill buttons have 24, with 8 between, so everything is concentric. The current stage's title is semibold; its number sits on the same disc as the others, because the orange is already in its ring and its button. A stage you have not reached is the same card switched off (`card-off`, no shadow, muted text); tapping it says what opens it. No card, open or closed, shows a record or a bookmark: saving is done in the lesson, and the header's ⋮ menu lists what is saved. Search takes the whole width of the header: one white field with the ✕ inside its end and no outline while you type (the caret shows the focus). Tapping a stage opens it in place, one at a time: the head does not change, and under it, from the title's edge, come one line with its size ("4 اسلاید، 4 سؤال"; for the current stage its state instead, when it is half read, failed or needs a subscription), and two actions. The Persian title is not shown anywhere in the list; the search still finds a stage by it. No notebook page, no character. The list opens at the current stage with one row above it in sight; when it leaves the screen, a pill brings it back.
- **Learning tracks.** Learning may grow from grammar to words and more, so whatever belongs to a track lives with the track and never with the account: its streak, level, performance, map and saved stages (`TRACKS` in `app-data.js`, `track.js`). The profile keeps only what is the person's: name, character, global rank, medals, certificate, subscription, and one summary card for each track.
- **The ⋮ menu.** The path's header has two buttons, search and a vertical ⋮. The menu grows out of the button's corner: icon, name, and the number it opens on, so most visits end there. What fits one card (streak, performance) rises as a bottom sheet; what scrolls (level, map, saved) is a page over the path with a back button and its own step in the browser's history, and back returns to the same place. Outside, Escape or back closes the menu.
- **Hover on an inner card.** `--inner-hover` moves the paper away from the card around it: 6% ink in light, 10% in dark, where 5% would land exactly on the card's colour and the tile would vanish.
- **Two buttons in a card.** Side by side, 48 high, the main one on the right where a Persian reader starts, as in the lesson's footer.
- **Switch.** Two or three equal choices on one track; the lighter side is the chosen one, in both themes.
- **Leaderboard.** The first three stand on a podium, then rows: rank, portrait, name, level, score. The podium is three blocks of the notebook's paper that touch, 1 in the middle, each with its place as a raised Persian number. The global one is tall (100, 76, 58), a rib for every step up, its top in gold, silver or bronze; the daily one is low (52, 42, 34) and only paper. The numbers are carved in relief, two slopes meeting in a ridge: in the medal's colour on the global one, in neutral grey on the daily one. Over the daily one, a ring that empties shows what is left of the day. All of it stands on the bare paper, like a state icon. Portraits have no frame: a coloured ring round one reads as selected. Your row is drawn in the other theme (its own `data-theme`: card, text, avatar and its tile), its number a step larger, and it says "شما"; on the podium your name sits on the same card. Nothing in the table is orange, which stays for what you can press or have picked. While it is out of sight it stays pinned above the menu, and tapping it goes there. When a place changes, the two rows trade places and the page does not move.
- **Profile.** Who you are (character, name, handle), where you stand (rank, score, medals), a card for each learning track (how far, level, streak with today's window of the fire, accuracy; the whole card leads to the track), then certificate and subscription. Somebody else's shows only how far they are and their level. The pen opens one page for editing both the name and the character: save wakes when something has changed, and leaving with something unsaved asks first, the browser's own back included. A missing number is a dash, never a zero.
- **Streak.** Seen, not read: the number of days, a bar that fills toward the record, and the last seven days as windows onto one dithered fire that runs through all of them. It burns higher the longer the streak was that day, and where it is deep it turns from the pen's orange to gold. A missed day is an empty window; today is the last one, ringed in orange until it is done. There is no flame icon: the fire is the only picture. The only words are "روز" and "رکورد".
- **Map.** One pixel per stage, 20 to a row; 40 zoomed out, so each row is one tier, or 10 zoomed in. It fills from the right, like Persian writing. One hue, four steps, the strongest for the best records; the current stage is marked in ink, the chosen one ringed. The zoom stays pinned under the head.
- **Charts.** Rank and score each have their own chart over the same days, with one axis, a 2px line and a dot on the latest day. A better rank is higher. Dragging reads both charts at the same day; the numbers are also in a table for screen readers.
- **Characters.** Five, in the hand of the state icons: گربه, سیمرغ, اژدها, شیر, جغد. The same parts, light and ordered dither (`avatar.js` follows `assets/states/source/_dither.js`), one cell to one CSS pixel at every size (64, 128 or 192 cells: bigger means more detail, not bigger dots), no outlines, and the same balance: half notebook paper, half one app colour. Medals, the podium and the streak's fire are made the same way. In the app a tier is called "سطح", never "طبقه". The tier (30 of them) adds shoulders, boots, a chest band and a cape, and every five tiers a new metal; it never changes the colour. The effect depends only on the global rank: a gold, silver or bronze laurel (1, 2, 3), a ring of light (4 to 10), glints (11 to 100), one glint (101 to 1,000). The designs are this prototype's proposal.
- **Dock.** Whatever answers to the page (your row, the chosen stage, save and cancel) floats above the menu, on the same gutter as the page, and the list keeps room under it.

### The certificate (spec 06: V6, S9, S10)

- **The sheet.** A4 on its side, white in both themes, because it leaves the app: printed, sent, put on LinkedIn. The name is the largest thing on it, then the course; the proof (QR, date, levels, ID) sits in one row at the foot.
- **Two languages, one record.** Persian runs right to left and English left to right, mirrored, from the same names, date and ID. The learner types both names.
- **The marbling.** One orange band, dithered like the state icons, after the marbled endpapers of old notebooks. The ID seeds its pattern, so every certificate has its own and the check page draws the same one.
- **The seal** has 30 teeth, one per level, around 1200. There is no signature and no count of hours: nobody signs it and the app does not measure them.
- **Before and after.** Until it is issued the band is blank, and seal, QR and ID are missing. On issue the band fills from its foot, the seal lands, the proof appears: once, and not at all with reduced motion.
- **The check page** repeats what the sheet prints and nothing else of the learner. A mistyped ID is told apart from one that does not exist.

## Do's and Don'ts

Do:
- Keep copy as short as it can be: one line under a title, and nothing the title, icon or button already says. A message whose title is enough has no text.
- Write counts as X/Y ("۹۶/۱۲۰۰", `U.of`), never "X از Y". Only the score label "امتیاز (از ۱۰۰۰)" and what a screen reader hears use words.
- Use tokens in components; add a token before adding a raw value.
- Start every element where the eye last stopped (the reading path).
- Keep orange for the next action, the current slide and the point of the rule.
- Pair every red or green with its icon or line shape.
- Put a translation next to the thing it translates.
- Check new copy and colours in both themes and at 375 × 640.

Don't:
- Add questions, picks or scoring to learning slides; that belongs to the test.
- Show right or wrong during the test; answers are marked only on the results page.
- Use the pen loop for anything but a choice, your own place in the table (orange) or the mark (green or red).
- Add font sizes outside the roles or spacing outside the scale.
- Use a mark whose colour differs from its margin icon.
- Put a bar down one side of a box: set things apart with a tint or space.
- Put boxes inside the notebook page, or marks and labels anywhere but its margin.
- Strike mistakes through: the red line under them keeps the wrong word readable.
- Let English text inherit right-to-left direction, or Persian inherit left-to-right.
- Animate anything the learner didn't cause, beyond the slide change and the notice arriving.

No `.impeccable/design.json` sidecar was written: the engine was not run in this project, and `system.html` serves as the machine-checkable reference.
