/*
 * Gramma — sample lessons for the learning-slides page.
 *
 * Slide counts follow the difficulty table in 1-MD/Gramma-01-Learning-Slides.pdf:
 *   D1 = 2, D2 = 3, D3 = 4, D4 = 5, D5 = 6 slides.
 * Lesson "does-not" is the sample content from section 6 of that PDF.
 * Lesson "polite" opens with the approved Figma MVP slide ("یک درخواست، دو لحن").
 * Everything else is sample content written for this prototype.
 *
 * Example markup inside English sentences (drawn as the teacher's marks on a notebook page):
 *   **word**  the point of the rule: a straight orange pen line under it
 *   ~~word~~  the mistake in a validation example: a curved red wavy line under it
 *
 * Example styles:
 *   default    one sentence + Persian translation
 *   labeled    two or three sentences, each with a short label in the page margin
 *   validation the wrong sentence (cross in the margin), then the right one (tick); marks shown at once,
 *              because the lesson is read-only and checking happens in the test after it
 *
 * Translation: example.fa when every sentence means the same thing (one line under the card,
 * as in Figma); item.fa when sentences mean different things (each under its own sentence).
 *
 * summary: sentence patterns shown on the last slide and on the completion screen, one per line.
 *   Fixed English words as text, [the part the learner fills in] in brackets: drawn as a dashed slot.
 */
window.GRAMMA_LESSONS = [
  {
    id: 'does-not',
    level: 3,
    difficulty: 'D1',
    title: 'Negatives with does not',
    relatedSlide: 1,
    summary: ['he / she / it does not [فعل ساده]'],
    slides: [
      {
        title: 'منفی کردن با does not',
        body: 'برای منفی کردن جمله با he، she یا it از does not استفاده کن.',
        example: {
          style: 'default',
          items: [{ en: 'She **does not** work on Fridays.' }],
          fa: 'او جمعه‌ها کار نمی‌کنه.'
        }
      },
      {
        title: 'فعل بعد از does not',
        body: 'بعد از does not، فعل اصلی به شکل ساده می‌آد.',
        example: {
          style: 'validation',
          items: [
            { mark: 'wrong', en: 'She does not ~~works~~ on Fridays.' },
            { mark: 'right', en: 'She does not **work** on Fridays.' }
          ],
          fa: 'او جمعه‌ها کار نمی‌کنه.'
        }
      }
    ]
  },
  {
    id: 'polite',
    level: 282,
    difficulty: 'D3',
    title: 'Polite requests',
    relatedSlide: 1,
    summary: ['Could you [فعل ساده] …?', 'Would you mind [فعل]ing …?'],
    slides: [
      {
        title: 'یک درخواست، دو لحن',
        body: 'درخواست اول رسمی‌تره، دومی برای گفت‌و‌گو با دوستت مناسبه.',
        example: {
          style: 'labeled',
          items: [
            { label: 'رسمی', en: 'Could you please **help me**?' },
            { label: 'خودمونی', en: 'Can you **give me a hand**?' }
          ],
          fa: 'میشه کمکم کنی؟'
        }
      },
      {
        title: 'بعد از Would you mind',
        body: 'بعد از Would you mind، فعل با ing می‌آد، نه با to.',
        example: {
          style: 'validation',
          items: [
            { mark: 'wrong', en: 'Would you mind ~~to open~~ the window?' },
            { mark: 'right', en: 'Would you mind **opening** the window?' }
          ],
          fa: 'میشه پنجره رو باز کنی؟'
        }
      },
      {
        title: 'Could برای محیط کار',
        body: 'Could از Can مؤدبانه‌تره. توی پیام کاری، درخواستت رو با Could شروع کن.',
        example: {
          style: 'default',
          items: [{ en: '**Could** you send me the report today?' }],
          fa: 'میشه گزارش رو امروز برام بفرستی؟'
        }
      },
      {
        title: 'جواب دادن به درخواست',
        body: 'برای قبول کردن کوتاه جواب بده. برای رد کردن، اول عذرخواهی کن.',
        example: {
          style: 'labeled',
          items: [
            { label: 'قبول', en: '**Sure**, no problem.', fa: 'حتماً، مشکلی نیست.' },
            { label: 'رد', en: "**Sorry**, I can't right now.", fa: 'ببخشید، الان نمی‌تونم.' }
          ]
        }
      }
    ]
  },
  {
    id: 'comparatives',
    level: 41,
    difficulty: 'D5',
    title: 'Comparing things',
    relatedSlide: 2,
    summary: ['[صفت کوتاه]er than', 'more [صفت بلند] than'],
    slides: [
      {
        title: 'صفت کوتاه + er',
        body: 'برای مقایسه با صفت‌های کوتاه، آخرش er اضافه کن.',
        example: {
          style: 'default',
          items: [{ en: 'This bag is **cheaper**.' }],
          fa: 'این کیف ارزون‌تره.'
        }
      },
      {
        title: 'صفت بلند با more',
        body: 'صفت‌های دو یا چند هجایی معمولاً er نمی‌گیرن. قبلشون more بیار.',
        example: {
          style: 'labeled',
          items: [
            { label: 'کوتاه', en: 'My room is **bigger**.', fa: 'اتاقم بزرگ‌تره.' },
            { label: 'بلند', en: 'This book is **more interesting**.', fa: 'این کتاب جالب‌تره.' }
          ]
        }
      },
      {
        title: 'بعد از مقایسه، than',
        body: 'چیزی که باهاش مقایسه می‌کنی، بعد از than می‌آد.',
        example: {
          style: 'validation',
          items: [
            { mark: 'wrong', en: 'She is taller ~~that~~ me.' },
            { mark: 'right', en: 'She is taller **than** me.' }
          ],
          fa: 'او از من قدبلندتره.'
        }
      },
      {
        title: 'دو حرف بی‌صدا',
        body: 'اگه صفت یک‌هجایی با حرف بی‌صدا + صدادار + بی‌صدا تموم بشه، حرف آخر دوتا می‌شه؛ مثلاً big می‌شه bigger.',
        example: {
          style: 'default',
          items: [{ en: 'Our new office is **bigger**.' }],
          fa: 'دفتر جدیدمون بزرگ‌تره.'
        }
      },
      {
        title: 'y آخر صفت',
        body: 'اگه صفت با حرف بی‌صدا + y تموم بشه، y به i تبدیل می‌شه و بعد er می‌آد.',
        example: {
          style: 'validation',
          items: [
            { mark: 'wrong', en: 'This task is ~~easyer~~.' },
            { mark: 'right', en: 'This task is **easier**.' }
          ],
          fa: 'این کار آسون‌تره.'
        }
      },
      {
        title: 'دو صفت بی‌قاعده',
        body: 'good و bad قاعده ندارن. شکل مقایسه‌شون رو حفظ کن.',
        example: {
          style: 'labeled',
          items: [
            { label: 'good', en: 'Her English is **better** now.', fa: 'انگلیسیش الان بهتره.' },
            { label: 'bad', en: 'The traffic is **worse** today.', fa: 'ترافیک امروز بدتره.' }
          ]
        }
      }
    ]
  }
];
