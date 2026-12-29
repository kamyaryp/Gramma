/*
 * Gramma — sample content, so that every stage of the sample accounts opens and can be tried.
 *
 * The lesson database (db/, the content team's) has stages 1 to 5. The lessons and tests here are written for this prototype
 * and are not checked by the content team. Three stages have their own, each at another difficulty, so tests of 4, 6 and 8
 * questions can be seen. Every other stage borrows the text of one of the first five under its own title (db.js).
 */
window.GrammaDemo = (function () {
  'use strict';

  const c = (text) => ({ type: 'context', text }), e = (text) => ({ type: 'explanation', text }), r = (text) => ({ type: 'rule', text });
  const x = (example, highlight, translation, mark) => ({ type: 'example', example, highlight, translation, ...(mark ? { mark } : {}) });
  const lesson = (stage, title, difficulty, ...slides) => ({ stage, title, titleFa: slides[0][0], difficulty, free: false, sample: true, slides: slides.map(([t, ...blocks]) => ({ title: t, blocks })) });

  // [category, skill, instruction, prompt, the right answer, three wrong ones]
  const SPOT = [1, 3, 0, 2], RULES = { D1: [4, 3], D2: [6, 5], D3: [8, 6] };
  function test(stage, title, difficulty, categories, rows) {
    const [size, minCorrect] = RULES[difficulty], per = size / 2;
    const bank = rows.map(([cat, skill, instruction, prompt, right, ...wrong], i) => {
      const at = SPOT[i % 4], all = wrong.slice(); all.splice(at, 0, right);
      return { id: `Q${String(i + 1).padStart(2, '0')}`, category: categories[cat], skill, instruction, prompt, options: { A: all[0], B: all[1], C: all[2], D: all[3] }, answerKey: 'ABCD'[at] };
    });
    const first = categories.map((k) => bank.filter((q) => q.category === k).slice(0, per)), firstAttempt = first[0].flatMap((q, i) => [q.id, first[1][i].id]);
    return { stage, title, difficulty, bank, assessment: { size, minCorrect, minPerCategory: per, minAccuracyPerCategory: 0.5, adaptiveCount: { withoutHistory: 0, withHistory: 1 }, firstAttempt, selection: { categories, perCategory: per, shuffleOptionsOnRetry: true }, timeLimitSeconds: null, showAnswers: 'after_submission' } };
  }

  const FILL = 'Complete the sentence.', REPLY = 'Choose the best reply.', RIGHT = 'Choose the correct sentence.';
  const LESSONS = [
    lesson(48, 'Let\'s', 'D1',
      ['بیا با هم', c('تمرین تموم شده و سارا خسته‌ست. به امیر می‌گه'), x('Let\'s rest.', 'Let\'s', 'بیا استراحت کنیم.'), c('بعد گرسنه می‌شن. امیر می‌گه'), x('Let\'s eat here.', 'Let\'s', 'بیا همین‌جا غذا بخوریم.')],
      ['کی انجامش می‌ده؟', e('با let\'s یک کار رو به بقیه پیشنهاد می‌دی و خودت هم توش هستی.'), r('بعد از let\'s شکل ساده فعل میاد: rest، eat، go.')],
      ['شکل درست', x('Let\'s going now.', 'going', '', 'wrong'), x('Let\'s go now.', 'go', 'بیا الان بریم.', 'right')]),
    lesson(97, 'would like', 'D2',
      ['یک چای، لطفاً', c('سارا و امیر توی یک کافه کوچیک نشستن. پیش‌خدمت میاد. سارا می‌گه'), x('I would like a cup of tea, please.', 'would like', 'یک فنجون چای می‌خوام، لطفاً.'), c('امیر هم کوتاه‌ترش رو می‌گه'), x('I\'d like a coffee.', 'I\'d like', 'یک قهوه می‌خوام.')],
      ['چرا نگفتن I want؟', e('جمله I want درسته، ولی توی کافه یا مغازه تند به نظر میاد. با would like همون خواسته رو مؤدبانه می‌گی.'), r('would like یعنی «می‌خوام»، نه «دوست دارم». شکل کوتاه I would like می‌شه I\'d like.')],
      ['وقتی یک کار رو می‌خوای', c('سارا جای کنار پنجره رو می‌بینه و می‌پرسه'), x('I\'d like to sit next to the window. Is that table free?', 'to sit', 'می‌خوام کنار پنجره بشینم. اون میز خالیه؟'), e('بعد از would like اگه فعل بیاد، قبلش to می‌ذاریم.')],
      ['تعارف کردن', c('امیر کیک رو جلوی سارا می‌گیره و می‌گه'), x('Would you like some cake?', 'Would you like', 'کیک می‌خوای؟'), x('Yes, please.', 'please', 'بله، لطفاً.')],
      ['یک اشتباه رایج', x('I\'d like sit here.', 'like sit', '', 'wrong'), x('I\'d like to sit here.', 'to sit', 'می‌خوام اینجا بشینم.', 'right')]),
    lesson(98, 'the / no article', 'D3',
      ['کدوم در؟', c('هوا سرده و فقط یک در بازه. سارا می‌گه'), x('Please close the door.', 'the door', 'لطفاً در رو ببند.'), e('هر دو می‌دونن کدوم در. برای همین سارا the گذاشت.')],
      ['بار اول، بار دوم', c('امیر از خریدش می‌گه'), x('I bought a bag. The bag is blue.', 'The bag', 'یک کیف خریدم. کیفه آبیه.'), r('بار اول a، بار دوم the: حالا شنونده می‌دونه کدوم رو می‌گی.')],
      ['حرف زدن کلی', c('سارا درباره همه قهوه‌ها حرف می‌زنه، نه یک فنجون مشخص'), x('I like coffee.', 'coffee', 'قهوه دوست دارم.'), x('I like the coffee.', 'the coffee', 'همین قهوه رو دوست دارم.'), e('هر دو جمله درستن، ولی یک معنی ندارن. بدون the کلی حرف می‌زنی.')],
      ['بدون the', x('I go to the work by bus.', 'the work', '', 'wrong'), x('I go to work by bus.', 'work', 'با اتوبوس می‌رم سر کار.', 'right'), r('برای work، وعده‌های غذا، زبان‌ها و ورزش‌ها معمولاً the نمی‌ذاریم.')])
  ];
  const TESTS = [
    test(48, 'Let\'s', 'D1', ['Form', 'Meaning'], [
      [0, 'base', FILL, 'Let\'s ___ now.', 'go', 'going', 'to go', 'goes'],
      [1, 'reply', REPLY, 'I\'m tired.', 'Let\'s rest.', 'Let\'s run.', 'Let\'s work.', 'Let\'s start again.'],
      [0, 'lets', FILL, '___ eat here.', 'Let\'s', 'Lets', 'Us', 'We\'s'],
      [1, 'reply', REPLY, 'It\'s raining.', 'Let\'s stay at home.', 'Let\'s sit in the garden.', 'Let\'s walk to the park.', 'Let\'s wash the car outside.'],
      [0, 'base', FILL, 'Let\'s ___ a photo.', 'take', 'takes', 'taking', 'to take'],
      [1, 'reply', REPLY, 'We are hungry.', 'Let\'s eat.', 'Let\'s sleep.', 'Let\'s read.', 'Let\'s wait.'],
      [0, 'lets', FILL, '___ not wait.', 'Let\'s', 'Lets', 'We', 'Us'],
      [1, 'reply', REPLY, 'This bag is heavy.', 'Let\'s carry it together.', 'Let\'s eat it.', 'Let\'s call it.', 'Let\'s open the door.']]),
    test(97, 'would like', 'D2', ['Form', 'Offers and requests'], [
      [0, 'would', FILL, 'I ___ like a glass of water, please.', 'would', 'am', 'have', 'was'],
      [1, 'request', 'Choose the polite way to ask.', 'You want a coffee.', 'I\'d like a coffee, please.', 'I want coffee now.', 'Give me coffee.', 'I like coffee.'],
      [0, 'to', FILL, 'I\'d like ___ a ticket.', 'to buy', 'buy', 'buying', 'bought'],
      [1, 'reply', REPLY, 'Would you like some tea?', 'Yes, please.', 'Yes, I like.', 'Yes, I am.', 'Yes, I was.'],
      [0, 'question', 'Complete the question.', '___ you like some cake?', 'Would', 'Are', 'Have', 'Is'],
      [1, 'request', 'Sara is at a café and wants to order politely. Choose what she says.', null, 'I\'d like a cup of tea and a piece of cake, please.', 'I like a cup of tea and a piece of cake, please.', 'I\'d like have a cup of tea and a piece of cake.', 'Bring me a cup of tea and a piece of cake now.'],
      [0, 'to', FILL, 'She\'d like ___ next to the window.', 'to sit', 'sit', 'sitting', 'sits'],
      [1, 'offer', 'Offer somebody a seat.', null, 'Would you like to sit down?', 'Do you sit down?', 'You like sitting.', 'Did you sit down?'],
      [0, 'question', 'Complete the question.', 'What ___ you like to eat?', 'would', 'are', 'have', 'is'],
      [1, 'reply', REPLY, 'Would you like to come with us?', 'I\'d love to, thanks.', 'I\'d love, thanks.', 'I\'m love to.', 'Yes, I come yesterday.'],
      [0, 'would', FILL, 'They ___ like a bigger room, please.', 'would', 'are', 'have', 'were'],
      [1, 'meaning', 'Choose the sentence with the same meaning.', 'I\'d like a sandwich.', 'I want a sandwich.', 'I like all sandwiches.', 'I had a sandwich.', 'I made a sandwich.']]),
    test(98, 'the / no article', 'D3', ['the', 'No article'], [
      [0, 'second', FILL, 'I bought a bag. ___ bag is blue.', 'The', 'A', 'An', 'Any'],
      [1, 'general', 'You are talking about all coffee. ' + RIGHT, null, 'I like coffee.', 'I like the coffees.', 'I like an coffee.', 'I like coffees the.'],
      [0, 'only', FILL, 'This room has one door. Please close ___ door.', 'the', 'a', 'an', 'any'],
      [1, 'place', FILL, 'I go to ___ by bus.', 'work', 'the work', 'a work', 'an work'],
      [0, 'only', FILL, '___ sun is hot today.', 'The', 'A', 'An', 'Any'],
      [1, 'language', FILL, 'She speaks ___ at home.', 'Persian', 'the Persian', 'a Persian', 'an Persian'],
      [0, 'best', FILL, 'She is ___ best player in our team.', 'the', 'a', 'an', 'any'],
      [1, 'meal', FILL, 'We have ___ at eight.', 'breakfast', 'the breakfast', 'a breakfasts', 'an breakfast'],
      [0, 'second', FILL, 'There is a café here. ___ café opens at nine.', 'The', 'A', 'An', 'Any'],
      [1, 'sport', FILL, 'They play ___ on Fridays.', 'football', 'the football', 'a football', 'an football'],
      [0, 'only', 'Complete the question.', 'Can you see ___ moon tonight?', 'the', 'a', 'an', 'any'],
      [1, 'general', 'You are talking about all cats. ' + RIGHT, null, 'Cats sleep a lot.', 'The cat sleep a lot.', 'A cats sleep a lot.', 'Cat sleep a lot.']])
  ];

  const by = (list) => new Map(list.map((i) => [i.stage, i])), lessons = by(LESSONS), tests = by(TESTS);
  return {
    lesson: (n) => lessons.get(n), test: (n) => tests.get(n),
    base: (n) => ((n - 1) % 5) + 1,                         // whose text a stage without its own borrows
    TOTAL: 1200
  };
})();
