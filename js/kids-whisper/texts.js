/* Надписи практик «Шёпот, похвала, „Отложите дела“» по идеям книги Ольги Валяевой «Предназначение быть мамой»
   (README.md) — ru / ua / en. Слова автора — дословно, в полях quote / phrases[].text / girl / boy (с «не» — правило
   «Авторское — дословно»); наш текст — без «не». { woman, man } — у мамы и у папы свои слова. */
import { sheet } from '../library/library.js'; // слова автора — с сервера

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
  trust: '«Счёт доверия ребёнка» →',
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
  trust: '«Рахунок довіри дитини» →',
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
  trust: '“My child’s trust account” →',
};

export const PACKS = { ru: RU, ua: UA, en: EN };

const langOf = (lang) => (lang === 'uk' ? 'ua' : PACKS[lang] ? lang : 'ru');

/** Надписи на языке: { ...наши, author: { слова автора } }; part — 'woman' | 'man'. */
export function whisperText(lang, part = 'woman') {
  const l = langOf(lang);
  const T = { ...RU, ...PACKS[l] };
  const out = {};
  for (const [k, v] of Object.entries(T)) out[k] = v && typeof v === 'object' && !Array.isArray(v) && 'woman' in v ? v[part] || v.woman : v;
  return { ...out, author: sheet('whisper', l) };
}
