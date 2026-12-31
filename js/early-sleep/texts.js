/* Надписи «Раннего сна» на трёх языках; род читателя — { woman, man }. Цитаты Ольги Валяевой — дословно
   (ru — из книг, ua и en — перевод). */

const BOOK_W = { ru: '«Предназначение быть женщиной»', ua: '«Призначення бути жінкою»', en: '“The Purpose of Being a Woman”' };
const BOOK_C = { ru: '«Женщина, которая приручила кризис»', ua: '«Жінка, яка приборкала кризу»', en: '“The Woman Who Tamed the Crisis”' };
const AUTHOR = { ru: 'Ольга Валяева', ua: 'Ольга Валяєва', en: 'Olga Valyaeva' };
const by = (lang, book) => `${AUTHOR[lang]}, ${book[lang]}`;

export const TEXTS = {
  ru: {
    title: 'Ранний сон',
    short: 'Лечь в свою планку отбоя',
    doneShort: { woman: 'Сегодня легла вовремя', man: 'Сегодня лёг вовремя' },
    lead: {
      woman: 'Привычка ложиться раньше — постепенно, по полчаса. Выбери планку отбоя, которую уже можешь держать, и отмечай вечер, когда легла вовремя.',
      man: 'Привычка ложиться раньше — постепенно, по полчаса. Выбери планку отбоя, которую уже можешь держать, и отмечай вечер, когда лёг вовремя.',
    },
    plank: 'Моя планка отбоя',
    mark: { woman: 'Я легла вовремя', man: 'Я лёг вовремя' },
    marked: { woman: 'Легла вовремя', man: 'Лёг вовремя' },
    step: 'Неделя без пропусков — планка держится. Можно сдвинуть её на полчаса раньше: {time}.',
    stepBtn: 'Сдвинуть на {time}',
    goal: 'Неделя в 21:00 — цель достигнута. Теперь главное — постоянство.',
    quotes: {
      crisis: '«Бесплатный способ, а сил он дает очень много, именно женских и мягких. Многие девушки говорят, что когда высыпаются, то становятся «другим человеком». А секрет того, чтобы начать высыпаться, в том, чтобы ложиться спать рано. Других секретов нет».',
      steady: '«Чтобы легче было войти в режим, важно постоянство: ежедневно вставать и ложиться в одно и то же время».',
      calm: '«Не менее важно отсутствие фанатизма. Например, так получилось, что вы сегодня ложитесь в час ночи. Вы понимаете, что это плохо, «так жить нельзя», и под давлением чувства вины обещаете себе «завтра лечь в 21:00». Ничего хорошего из такого обещания не получится».',
      shift: '«Сдвигайте отбой и подъем на полчаса. И добивайтесь устойчивого результата. А затем ставьте новую планку — еще на полчаса раньше».',
      aim: 'Её рекомендация женщинам: «Ложиться спать в 21:00».',
    },
  },
  ua: {
    title: 'Ранній сон',
    short: 'Лягти у свою планку відбою',
    doneShort: { woman: 'Сьогодні лягла вчасно', man: 'Сьогодні ліг вчасно' },
    lead: {
      woman: 'Звичка лягати раніше — поступово, по пів години. Обери планку відбою, яку вже можеш тримати, і відзначай вечір, коли лягла вчасно.',
      man: 'Звичка лягати раніше — поступово, по пів години. Обери планку відбою, яку вже можеш тримати, і відзначай вечір, коли ліг вчасно.',
    },
    plank: 'Моя планка відбою',
    mark: { woman: 'Я лягла вчасно', man: 'Я ліг вчасно' },
    marked: { woman: 'Лягла вчасно', man: 'Ліг вчасно' },
    step: 'Тиждень без пропусків — планка тримається. Можна зсунути її на пів години раніше: {time}.',
    stepBtn: 'Зсунути на {time}',
    goal: 'Тиждень о 21:00 — мети досягнуто. Тепер головне — сталість.',
    quotes: {
      crisis: '«Безкоштовний спосіб, а сил він дає дуже багато, саме жіночих і м’яких. Багато дівчат кажуть, що коли висипаються, то стають «іншою людиною». А секрет того, щоб почати висипатися, у тому, щоб лягати спати рано. Інших секретів немає».',
      steady: '«Щоб легше було увійти в режим, важлива сталість: щодня вставати й лягати в один і той самий час».',
      calm: '«Не менш важлива відсутність фанатизму. Наприклад, так вийшло, що ви сьогодні лягаєте о першій ночі. Ви розумієте, що це погано, «так жити не можна», і під тиском почуття провини обіцяєте собі «завтра лягти о 21:00». Нічого доброго з такої обіцянки не вийде».',
      shift: '«Зсувайте відбій і підйом на пів години. І домагайтеся стійкого результату. А потім ставте нову планку — ще на пів години раніше».',
      aim: 'Її порада жінкам: «Лягати спати о 21:00».',
    },
  },
  en: {
    title: 'Early to bed',
    short: 'Go to bed by your bedtime bar',
    doneShort: { woman: 'In bed on time today', man: 'In bed on time today' },
    lead: {
      woman: 'The habit of going to bed earlier — step by step, half an hour at a time. Choose a bedtime bar you can already keep, and mark each evening you went to bed on time.',
      man: 'The habit of going to bed earlier — step by step, half an hour at a time. Choose a bedtime bar you can already keep, and mark each evening you went to bed on time.',
    },
    plank: 'My bedtime bar',
    mark: { woman: 'I went to bed on time', man: 'I went to bed on time' },
    marked: { woman: 'In bed on time', man: 'In bed on time' },
    step: 'A week with no misses — the bar holds. You can move it half an hour earlier: {time}.',
    stepBtn: 'Move to {time}',
    goal: 'A week at 21:00 — goal reached. Now what matters is consistency.',
    quotes: {
      crisis: '“It costs nothing, yet it gives a great deal of strength — feminine, gentle strength. Many women say that when they get enough sleep, they become “a different person”. And the secret to getting enough sleep is going to bed early. There are no other secrets.”',
      steady: '“To settle into a routine more easily, consistency matters: getting up and going to bed at the same time every day.”',
      calm: '“Just as important is not overdoing it. Say it happened that tonight you go to bed at one in the morning. You know it’s bad, “I can’t live like this”, and under the weight of guilt you promise yourself “tomorrow I’ll go to bed at 21:00”. Nothing good will come of such a promise.”',
      shift: '“Move your bedtime and wake-up by half an hour. Reach a steady result. Then set a new bar — another half hour earlier.”',
      aim: 'Her advice to women: “Go to bed at 21:00.”',
    },
  },
};

/** Подписи цитат: из какой книги. */
export const sourceOf = (lang, key) => by(TEXTS[lang] ? lang : 'ru', key === 'crisis' ? BOOK_C : BOOK_W);
export const textsOf = (lang) => TEXTS[lang] || TEXTS.ru;
