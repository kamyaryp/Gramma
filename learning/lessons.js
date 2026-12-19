/*
 * Sample lessons for the Gramma learning-slides prototype.
 * Slide count follows difficulty: D1 = 2, D2 = 3, D3 = 4, D4 = 5, D5 = 6.
 * Content strings are trusted, hand-written HTML. English sits in
 * <span class="en"> inside Persian text so it renders in Geist.
 *
 * Slide kinds map to the Figma "Learn / Example" component styles:
 *   default    — one sentence, highlighted structure, translation
 *   labeled    — two or three labelled sentences (formal/informal, before/after)
 *   validation — an incorrect and a correct sentence
 *
 * In validation slides the phrase that changes is wrapped in <u>. Both
 * verdicts get the same mark (see .fix-mark in styles.css); only its colour
 * differs, so the ✕ / ✓ icon carries the meaning for colour-blind readers.
 */
window.GRAMMA_LESSONS = [
  {
    id: "does-not",
    stage: 1,
    difficulty: "D1",
    title: "Does not + verb",
    relatedSlide: 1,
    relatedQuestion: 2,
    slides: [
      {
        kind: "default",
        rule: 'منفی کردن با <span class="en">does not</span>',
        body: 'برای منفی کردن جمله با <span class="en">he</span>، <span class="en">she</span> یا <span class="en">it</span> از <span class="en">does not</span> استفاده کن.',
        examples: [{ text: "She <b>does not</b> work on Fridays." }],
        translation: "او جمعه‌ها کار نمی‌کنه."
      },
      {
        kind: "validation",
        rule: 'بعد از <span class="en">does not</span>، فعل ساده میاد',
        body: '<span class="en">s</span> سوم‌شخص فقط یک بار میاد: روی <span class="en">does</span>.',
        examples: [
          { verdict: "wrong", text: "She does not <u>works</u> on Fridays." },
          { verdict: "right", text: "She does not <u>work</u> on Fridays." }
        ],
        translation: "او جمعه‌ها کار نمی‌کنه.",
        summary: '<span class="en">he / she / it + does not</span> + فعل ساده'
      }
    ]
  },
  {
    id: "polite-requests",
    stage: 282,
    difficulty: "D3",
    title: "Polite requests",
    relatedSlide: 3,
    relatedQuestion: 4,
    slides: [
      {
        kind: "default",
        rule: 'درخواست مؤدبانه با <span class="en">Could you</span>',
        body: 'جمله رو با <span class="en">Could you</span> شروع کن تا درخواستت مؤدبانه‌تر بشه.',
        examples: [{ text: "<b>Could you</b> open the window?" }],
        translation: "میشه پنجره رو باز کنی؟"
      },
      {
        kind: "labeled",
        rule: "یک درخواست، دو لحن",
        body: "درخواست اول رسمی‌تره، دومی برای گفت‌وگو با دوستت مناسبه.",
        examples: [
          { label: "01  FORMAL", text: "Could you please <b>help me</b>?" },
          { label: "02  INFORMAL", text: "Can you <b>give me a hand</b>?" }
        ],
        translation: "میشه کمکم کنی؟"
      },
      {
        kind: "labeled",
        rule: 'با <span class="en">please</span> نرم‌ترش کن',
        body: '<span class="en">please</span> می‌تونه بعد از <span class="en">Could you</span> یا آخر جمله بیاد.',
        examples: [
          { label: "01  BEFORE", text: "Could you send me the file?" },
          { label: "02  AFTER", text: "Could you <b>please</b> send me the file?" },
          { label: "03  ALSO", text: "Could you send me the file, <b>please</b>?" }
        ],
        translation: "میشه لطفاً فایل رو برام بفرستی؟"
      },
      {
        kind: "validation",
        rule: 'بعد از <span class="en">Could you</span>، فعل ساده میاد',
        body: 'فعل بعد از <span class="en">Could you</span> نه <span class="en">to</span> می‌گیره، نه <span class="en">s</span>.',
        examples: [
          { verdict: "wrong", text: "Could you <u>to help</u> me?" },
          { verdict: "right", text: "Could you <u>help</u> me?" }
        ],
        translation: "میشه کمکم کنی؟",
        summary: '<span class="en">Could you (please)</span> + فعل ساده'
      }
    ]
  },
  {
    id: "for-since",
    stage: 640,
    difficulty: "D5",
    title: "For and since",
    relatedSlide: 4,
    relatedQuestion: 3,
    slides: [
      {
        kind: "default",
        rule: '<span class="en">for</span> برای طول زمان',
        body: 'وقتی می‌گی یک کار چقدر طول کشیده، از <span class="en">for</span> استفاده کن.',
        examples: [{ text: "I have lived here <b>for</b> ten years." }],
        translation: "ده ساله که اینجا زندگی می‌کنم."
      },
      {
        kind: "default",
        rule: '<span class="en">since</span> برای نقطه شروع',
        body: 'وقتی می‌گی یک کار از کِی شروع شده، از <span class="en">since</span> استفاده کن.',
        examples: [{ text: "I have lived here <b>since</b> 2015." }],
        translation: "از ۲۰۱۵ اینجا زندگی می‌کنم."
      },
      {
        kind: "labeled",
        rule: "یک واقعیت، دو نگاه",
        body: "هر دو جمله یک معنی دارن. یکی طول زمان رو می‌گه، یکی نقطه شروع رو.",
        examples: [
          { label: "01  DURATION", text: "She has worked here <b>for</b> three months." },
          { label: "02  STARTING POINT", text: "She has worked here <b>since</b> March." }
        ],
        translation: "سه ماهه که اینجا کار می‌کنه."
      },
      {
        kind: "labeled",
        rule: '<span class="en">since</span> با ساعت، روز و رویداد',
        body: 'بعد از <span class="en">since</span> هر چیزی میاد که لحظه شروع رو نشون بده.',
        examples: [
          { label: "01  TIME", text: "I have been awake <b>since 6 a.m.</b>" },
          { label: "02  DAY", text: "He has been quiet <b>since Monday</b>." },
          { label: "03  EVENT", text: "We have been friends <b>since school</b>." }
        ]
      },
      {
        kind: "validation",
        rule: '<span class="en">since</span> با طول زمان نمیاد',
        body: 'اگه بعدش عدد و واحد زمان اومد، <span class="en">for</span> لازمه.',
        examples: [
          { verdict: "wrong", text: "I have waited <u>since</u> two hours." },
          { verdict: "right", text: "I have waited <u>for</u> two hours." }
        ],
        translation: "دو ساعته منتظرم."
      },
      {
        kind: "validation",
        rule: "حال ساده اینجا جواب نمی‌ده",
        body: "برای کاری که از گذشته شروع شده و هنوز ادامه داره، حال کامل لازمه.",
        examples: [
          { verdict: "wrong", text: "I <u>live</u> here since 2015." },
          { verdict: "right", text: "I <u>have lived</u> here since 2015." }
        ],
        translation: "از ۲۰۱۵ اینجا زندگی می‌کنم.",
        summary: '<span class="en">for</span> + طول زمان  ·  <span class="en">since</span> + نقطه شروع'
      }
    ]
  }
];
