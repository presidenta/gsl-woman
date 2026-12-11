/* Надписи практик «Шёпот, похвала, „Отложите дела“» по идеям книги Ольги Валяевой «Предназначение быть мамой»
   (README.md) — ru / ua / en. Слова автора — дословно, в полях quote / phrases[].text / girl / boy (с «не» — правило
   «Авторское — дословно»); наш текст — без «не». { woman, man } — у мамы и у папы свои слова. */

const RU = {
  title: 'Шёпот на ночь, похвала, «Отложите дела» — по идеям книги Ольги Валяевой',
  source: '— Ольга Валяева, «Предназначение быть мамой»',
  whisperTitle: 'Шёпот спящему ребёнку',
  whisperLead: 'Через 15 минут после того, как ребёнок уснул, обними его и шепни на ушко одну-две фразы — 3–5 минут, каждый вечер понемногу. Выбирай те, после которых у тебя самой глубокий выдох: значит, они сейчас нужны вам обоим.',
  whisperQuote: 'Эта магия доступна вам всегда, она не стоит денег, для этого не нужно ничего особенного. Просто дождаться, когда ваш малыш будет сладко сопеть, — и прошептать ему что-то важное на ушко.',
  phrasesTitle: 'Фразы из книги — дословно (у автора — для сына); строка «Дочке» — те же слова для девочки',
  daughter: 'Дочке:',
  whisperMark: { woman: 'Прошептала сегодня', man: 'Прошептал сегодня' },
  whisperDone: { woman: '✓ Прошептала сегодня', man: '✓ Прошептал сегодня' },
  whisperCount: 'за 7 дней: {n} из 7',
  praiseTitle: 'Как хвалить: девочку — за качества, мальчика — за поступки',
  girlTitle: 'Девочку — часто и за то, какая она есть. Примеры из книги:',
  girlMoreTitle: 'Ещё примеры:',
  girlMore: ['«Ты у меня такая добрая»', '«Какая ты нежная»', '«Как с тобой светло»', '«Ты моё солнышко»'],
  boyTitle: 'Мальчика — за конкретный поступок, старание и результат. Примеры из книги:',
  boyMoreTitle: 'Ещё примеры:',
  boyMore: ['«Ты сам собрал этот домик — до последней детали!»', '«Ты заступился за сестру — это по-мужски»', '«Ты сам починил велосипед — вот это руки!»', '«Ты донёс бабушке сумку до двери — мне так приятно»'],
  loveNote: 'И каждый день, всем детям: «Я тебя люблю» — вслух, просто так.',
  pauseTitle: 'День «Отложите свои дела»',
  pauseLead: 'Раз в неделю — день, когда на каждый зов ребёнка ты откликаешься сразу.',
  pauseMark: 'Отметить: такой день был',
  pauseDone: '✓ Такой день был на этой неделе',
  pauseCount: 'за 4 недели: {n} из 4',
  trust: 'Анкета «Счёт доверия ребёнка» →',
};

const UA = {
  title: 'Шепіт на ніч, похвала, «Відкладіть справи» — за ідеями книги Ольги Валяєвої',
  source: '— Ольга Валяєва, «Призначення бути мамою»',
  whisperTitle: 'Шепіт дитині, що спить',
  whisperLead: 'Через 15 хвилин після того, як дитина заснула, обійми її й шепни на вушко одну-дві фрази — 3–5 хвилин, щовечора потроху. Обирай ті, після яких у тебе самої глибокий видих: отже, вони зараз потрібні вам обом.',
  whisperQuote: 'Ця магія доступна вам завжди, вона не коштує грошей, для цього не потрібно нічого особливого. Просто дочекатися, коли ваш малюк солодко сопітиме, — і прошепотіти йому щось важливе на вушко.',
  phrasesTitle: 'Фрази з книги — дослівно (в авторки — для сина); рядок «Доньці» — ті самі слова для дівчинки',
  daughter: 'Доньці:',
  whisperMark: { woman: 'Прошепотіла сьогодні', man: 'Прошепотів сьогодні' },
  whisperDone: { woman: '✓ Прошепотіла сьогодні', man: '✓ Прошепотів сьогодні' },
  whisperCount: 'за 7 днів: {n} із 7',
  praiseTitle: 'Як хвалити: дівчинку — за якості, хлопчика — за вчинки',
  girlTitle: 'Дівчинку — часто й за те, яка вона є. Приклади з книги:',
  girlMoreTitle: 'Ще приклади:',
  girlMore: ['«Ти в мене така добра»', '«Яка ти ніжна»', '«Як із тобою світло»', '«Ти моє сонечко»'],
  boyTitle: 'Хлопчика — за конкретний вчинок, старання й результат. Приклади з книги:',
  boyMoreTitle: 'Ще приклади:',
  boyMore: ['«Ти сам зібрав цей будиночок — до останньої деталі!»', '«Ти заступився за сестру — це по-чоловічому»', '«Ти сам полагодив велосипед — оце руки!»', '«Ти доніс бабусі сумку до дверей — мені так приємно»'],
  loveNote: 'І щодня, усім дітям: «Я тебе люблю» — вголос, просто так.',
  pauseTitle: 'День «Відкладіть свої справи»',
  pauseLead: 'Раз на тиждень — день, коли на кожен поклик дитини ти відгукуєшся одразу.',
  pauseMark: 'Позначити: такий день був',
  pauseDone: '✓ Такий день був цього тижня',
  pauseCount: 'за 4 тижні: {n} із 4',
  trust: 'Анкета «Рахунок довіри дитини» →',
};

const EN = {
  title: 'Night whisper, praise, “Put your things aside” — based on the ideas of Olga Valyaeva’s book',
  source: '— Olga Valyaeva, “The Purpose of Being a Mother”',
  whisperTitle: 'A whisper to a sleeping child',
  whisperLead: 'About 15 minutes after your child falls asleep, hug them and whisper one or two phrases into their ear — 3–5 minutes, a little every evening. Choose the ones after which you yourself breathe out deeply: that means you both need them now.',
  whisperQuote: 'This magic is always available to you, it costs no money, nothing special is needed. Just wait until your little one is sweetly snuffling — and whisper something important into their ear.',
  phrasesTitle: 'Phrases from the book — word for word (the author wrote them for a son); the “For a daughter” line gives the same words for a girl',
  daughter: 'For a daughter:',
  whisperMark: { woman: 'I whispered today', man: 'I whispered today' },
  whisperDone: { woman: '✓ I whispered today', man: '✓ I whispered today' },
  whisperCount: 'in 7 days: {n} of 7',
  praiseTitle: 'How to praise: a girl — for her qualities, a boy — for his deeds',
  girlTitle: 'A girl — often, and for who she is. Examples from the book:',
  girlMoreTitle: 'More examples:',
  girlMore: ['“You are so kind”', '“How tender you are”', '“It is so bright with you”', '“You are my sunshine”'],
  boyTitle: 'A boy — for a specific deed, his effort and the result. Examples from the book:',
  boyMoreTitle: 'More examples:',
  boyMore: ['“You built this house yourself — down to the last piece!”', '“You stood up for your sister — that is what a man does”', '“You fixed the bike yourself — what hands!”', '“You carried grandma’s bag right to the door — that makes me so happy”'],
  loveNote: 'And every day, to every child: “I love you” — out loud, just because.',
  pauseTitle: 'The day “Put your things aside”',
  pauseLead: 'Once a week — a day when you answer every call of your child at once.',
  pauseMark: 'Mark: we had such a day',
  pauseDone: '✓ We had such a day this week',
  pauseCount: 'in 4 weeks: {n} of 4',
  trust: 'Questionnaire “My child’s trust account” →',
};

/* Слова автора — дословно. phrases: text — для сына (как в книге), girl — та же фраза для дочки (наша правка рода),
   when — когда помогает (по книге, коротко). */
const AUTHOR = {
  ru: {
    phrases: [
      { text: 'Я твоя мама, а ты мой сын.', girl: 'Я твоя мама, а ты моя дочка.', when: 'когда хочется крепче почувствовать душевную связь и кто кому родитель' },
      { text: 'Я большая, а ты маленький.', girl: 'Я большая, а ты маленькая.', when: 'об иерархии: дети расслабляются, когда мама становится взрослой' },
      { text: 'Я даю, а ты бери.', girl: 'Я даю, а ты бери.', when: 'если мама пытается из детей энергию «выкачивать»' },
      { text: 'Ты самый лучший сын для меня.', girl: 'Ты самая лучшая дочка для меня.', when: 'каждый хорош на своём месте' },
      { text: 'Ты именно тот сын, который нужен нам.', girl: 'Ты именно та дочка, которая нужна нам.', when: 'если часто сравниваешь с другими' },
      { text: 'Тебе не нужно ничего для меня делать, я люблю тебя за то, что ты есть.', girl: 'Тебе не нужно ничего для меня делать, я люблю тебя за то, что ты есть.', when: 'снимает с ребёнка груз — «заслуживать» любовь' },
      { text: 'Я очень рада, что ты есть.', girl: 'Я очень рада, что ты есть.', when: 'если приход ребёнка был для тебя трудным' },
      { text: 'Я рада, что ты мальчик.', girl: 'Я рада, что ты девочка.', when: 'если хотели ребёнка другого пола' },
      { text: 'Мы с папой тебя очень любим, ты наш сын.', girl: 'Мы с папой тебя очень любим, ты наша дочка.', when: 'ключевое слово — «наш»' },
      { text: 'Твой папа — самый лучший папа для тебя. Я разрешаю тебе любить папу и брать от него.', girl: 'Твой папа — самый лучший папа для тебя. Я разрешаю тебе любить папу и брать от него.', when: 'если с отцом ребёнка конфликт или он далеко' },
      { text: 'Мне очень жаль.', girl: 'Мне очень жаль.', when: 'если днём поругались или сорвалась' },
      { text: 'Я горжусь тобой.', girl: 'Я горжусь тобой.', when: 'особенно — если ребёнок отличается от других' },
      { text: 'Я люблю тебя.', girl: 'Я люблю тебя.', when: 'три волшебных слова — со всем сердцем' },
    ],
    girl: ['«Красавица моя!»', '«Моя ты хозяюшка»', '«Мамина умница»', '«Моя радость»', '«Я люблю тебя за то, какая ты есть. И тебе не обязательно что-то делать для того, чтобы я тебя любила».'],
    girlQuote: 'Помните, что перехвалить девочек просто невозможно!',
    boy: ['«Ты так здорово помог папе с этими тяжелыми сумками»', '«Ты сделал такую классную кормушку для птиц!»', '«Как ты удачно подобрал свитер к этим джинсам»', '«Спасибо, что помог папе починить розетку»', '«Без тебя бы мне сумки из машины просто не донести»', '«Пятерка в четверти по математике — это круто!»'],
    boyQuote: 'Хвалим мы мальчишек только за поступки, но любовь выражаем к ним постоянно и как можно чаще. Потому как «Я тебя люблю» — это не похвала, это витамин для роста и развития.',
    pauseQuote: 'Попробуйте сегодня все бросить, как только к вам подойдет ребенок. Все свои суперважные дела оставить незаконченными. Показать ему, что он очень важен для вас. Откликнуться на его призыв сразу же, моментально. Без «подожди» и «не сейчас».',
  },
  ua: {
    phrases: [
      { text: 'Я твоя мама, а ти мій син.', girl: 'Я твоя мама, а ти моя донька.', when: 'коли хочеться міцніше відчути душевний зв’язок і хто кому батьки' },
      { text: 'Я велика, а ти маленький.', girl: 'Я велика, а ти маленька.', when: 'про ієрархію: діти розслабляються, коли мама стає дорослою' },
      { text: 'Я даю, а ти бери.', girl: 'Я даю, а ти бери.', when: 'якщо мама намагається з дітей енергію «викачувати»' },
      { text: 'Ти найкращий син для мене.', girl: 'Ти найкраща донька для мене.', when: 'кожен добрий на своєму місці' },
      { text: 'Ти саме той син, який потрібен нам.', girl: 'Ти саме та донька, яка потрібна нам.', when: 'якщо часто порівнюєш з іншими' },
      { text: 'Тобі не треба нічого для мене робити, я люблю тебе за те, що ти є.', girl: 'Тобі не треба нічого для мене робити, я люблю тебе за те, що ти є.', when: 'знімає з дитини тягар — «заслуговувати» любов' },
      { text: 'Я дуже рада, що ти є.', girl: 'Я дуже рада, що ти є.', when: 'якщо прихід дитини був для тебе важким' },
      { text: 'Я рада, що ти хлопчик.', girl: 'Я рада, що ти дівчинка.', when: 'якщо хотіли дитину іншої статі' },
      { text: 'Ми з татом тебе дуже любимо, ти наш син.', girl: 'Ми з татом тебе дуже любимо, ти наша донька.', when: 'ключове слово — «наш»' },
      { text: 'Твій тато — найкращий тато для тебе. Я дозволяю тобі любити тата й брати від нього.', girl: 'Твій тато — найкращий тато для тебе. Я дозволяю тобі любити тата й брати від нього.', when: 'якщо з батьком дитини конфлікт або він далеко' },
      { text: 'Мені дуже шкода.', girl: 'Мені дуже шкода.', when: 'якщо вдень посварилися або зірвалася' },
      { text: 'Я пишаюся тобою.', girl: 'Я пишаюся тобою.', when: 'особливо — якщо дитина відрізняється від інших' },
      { text: 'Я люблю тебе.', girl: 'Я люблю тебе.', when: 'три чарівні слова — з усім серцем' },
    ],
    girl: ['«Красуне моя!»', '«Господинечко моя»', '«Мамина розумничка»', '«Радість моя»', '«Я люблю тебе за те, яка ти є. І тобі не обов’язково щось робити для того, щоб я тебе любила».'],
    girlQuote: 'Пам’ятайте, що перехвалити дівчаток просто неможливо!',
    boy: ['«Ти так чудово допоміг татові з цими важкими сумками»', '«Ти зробив таку класну годівничку для птахів!»', '«Як ти вдало дібрав светр до цих джинсів»', '«Дякую, що допоміг татові полагодити розетку»', '«Без тебе я б сумки з машини просто не донесла»', '«П’ятірка в чверті з математики — це круто!»'],
    boyQuote: 'Хвалимо ми хлопчиків тільки за вчинки, але любов виражаємо до них постійно й якомога частіше. Бо «Я тебе люблю» — це не похвала, це вітамін для росту й розвитку.',
    pauseQuote: 'Спробуйте сьогодні все кинути, щойно до вас підійде дитина. Усі свої суперважливі справи залишити незакінченими. Показати їй, що вона дуже важлива для вас. Відгукнутися на її поклик одразу ж, миттєво. Без «зачекай» і «не зараз».',
  },
  en: {
    phrases: [
      { text: 'I am your mum, and you are my son.', girl: 'I am your mum, and you are my daughter.', when: 'when you want to feel the heart bond — and who is whose parent — more strongly' },
      { text: 'I am big, and you are little.', girl: 'I am big, and you are little.', when: 'about hierarchy: children relax when mum becomes the grown-up' },
      { text: 'I give, and you take.', girl: 'I give, and you take.', when: 'if mum tries to “pump” energy out of her children' },
      { text: 'You are the very best son for me.', girl: 'You are the very best daughter for me.', when: 'each one is good in their own place' },
      { text: 'You are exactly the son we need.', girl: 'You are exactly the daughter we need.', when: 'if you often compare them with others' },
      { text: 'You don’t have to do anything for me; I love you because you exist.', girl: 'You don’t have to do anything for me; I love you because you exist.', when: 'lifts from the child the burden of “earning” love' },
      { text: 'I am so glad you exist.', girl: 'I am so glad you exist.', when: 'if the child’s arrival was hard for you' },
      { text: 'I am glad you are a boy.', girl: 'I am glad you are a girl.', when: 'if you hoped for a child of the other sex' },
      { text: 'Dad and I love you very much; you are our son.', girl: 'Dad and I love you very much; you are our daughter.', when: 'the key word is “our”' },
      { text: 'Your dad is the very best dad for you. I allow you to love your dad and take from him.', girl: 'Your dad is the very best dad for you. I allow you to love your dad and take from him.', when: 'if there is conflict with the child’s father or he is far away' },
      { text: 'I am very sorry.', girl: 'I am very sorry.', when: 'if you quarrelled or snapped during the day' },
      { text: 'I am proud of you.', girl: 'I am proud of you.', when: 'especially if the child is different from others' },
      { text: 'I love you.', girl: 'I love you.', when: 'three magic words — with all your heart' },
    ],
    girl: ['“My beauty!”', '“My little homemaker”', '“Mummy’s clever girl”', '“My joy”', '“I love you for who you are. And you don’t have to do anything for me to love you.”'],
    girlQuote: 'Remember that it is simply impossible to over-praise girls!',
    boy: ['“You helped Dad so well with those heavy bags”', '“You made such a cool bird feeder!”', '“How well you matched that jumper with these jeans”', '“Thank you for helping Dad fix the socket”', '“Without you I simply couldn’t have carried the bags from the car”', '“An A in maths for the term — that’s awesome!”'],
    boyQuote: 'We praise boys only for their deeds, but we express our love for them constantly and as often as possible. Because “I love you” is not praise, it is a vitamin for growth and development.',
    pauseQuote: 'Try today to drop everything as soon as your child comes to you. Leave all your super-important things unfinished. Show them that they are very important to you. Respond to their call at once, instantly. Without “wait” and “not now”.',
  },
};

export const PACKS = { ru: RU, ua: UA, en: EN };
export const AUTHOR_PACKS = AUTHOR;

const langOf = (lang) => (lang === 'uk' ? 'ua' : PACKS[lang] ? lang : 'ru');

/** Надписи на языке: { ...наши, author: { слова автора } }; part — 'woman' | 'man'. */
export function whisperText(lang, part = 'woman') {
  const l = langOf(lang);
  const T = { ...RU, ...PACKS[l] };
  const out = {};
  for (const [k, v] of Object.entries(T)) out[k] = v && typeof v === 'object' && !Array.isArray(v) && 'woman' in v ? v[part] || v.woman : v;
  return { ...out, author: AUTHOR[l] || AUTHOR.ru };
}
