/* Надписи анкет по идеям книг Ольги Валяевой (README.md) — ru / ua / en. Язык — как у всего приложения (core/i18n.js).
   { woman, man } — у женской и мужской части свои слова. Наш текст — без «не», «нет», «ни», «без». */
import { getLang } from '../core/i18n.js';

const RU = {
  byShort: 'По идеям книг Ольги Валяевой',
  verdict: 'Ответ',
  by: 'По идеям книги Ольги Валяевой {book}',
  source: 'Ольга Валяева, {book}',
  book: { mama: '«Предназначение быть мамой»', krizis: '«Женщина, которая приручила кризис»' },
  scale: {
    freq: { often: 'Часто', sometimes: 'Иногда', rarely: 'Редко' },
    habit: { often: 'Уже так', sometimes: 'Иногда', rarely: 'Пока иначе' },
  },
  pickHint: 'Выбери, что ближе тебе сейчас',
  tickHint: 'Отметь, что узнаёшь в себе',
  result: 'Мой итог',
  resultEmpty: 'Ответь хотя бы на один вопрос — итог появится здесь.',
  scaleCounts: '{a} — {often} · {b} — {sometimes} · {c} — {rarely}',
  start: 'С чего начать — по одному шагу в неделю',
  allGood: 'Всё отмечено «{often}». Держи этот ритм.',
  pickCounts: 'Опора — {a} · где расти — {b}',
  pickSkipped: ' · пока пропущено — {c}',
  pickGrow: 'Где расти — и первый шаг',
  pickAll: 'Во всех парах ты выбираешь опору. Держи этот путь.',
  tickNone: 'Отметь то, что узнаёшь в себе, — итог появится здесь.',
  tickWay: 'Женский путь для каждой отметки',
  ledgerPlus: 'Пополнила на этой неделе',
  ledgerMinus: 'Списала на этой неделе',
  ledgerPlusMan: 'Пополнил на этой неделе',
  ledgerMinusMan: 'Списал на этой неделе',
  ledgerCounts: 'Пополнений — {a} · списаний — {b}',
  ledgerAdvice: 'На каждое списание — одно пополнение, а лучше два. До баланса этой недели: ещё {n}.',
  ledgerAhead: 'Пополнений больше, чем списаний, — счёт растёт.',
  ledgerWeek: 'Неделя с {date}',
  wishCount: 'Желаний — {n} из 100 · сбылось — {done}',
  wishPh: 'Я хочу…',
  wishAdd: 'Добавить',
  wishDone: 'Сбылось',
  wishUndo: 'Вернуть в список',
  wishGoal: 'Сделать целью',
  wishGoalDone: 'Уже в «Моих целях»',
  wishGoalToast: 'Желание — в «Моих целях»',
  wishRemove: 'Убрать',
  wishRemoveAsk: 'Убрать желание «{text}»?',
  wishEmpty: 'Пока пусто — запиши первое желание.',
  wishHow: 'Как сказать мужу о желании',
  wishHowText: 'Скажи о желании легко, как просьбу, — так мужчине проще его исполнить: «Поедем — здорово. Пока остаёмся — и тут хорошо. А я хочу…»',
};

const UA = {
  byShort: 'За ідеями книг Ольги Валяєвої',
  verdict: 'Відповідь',
  by: 'За ідеями книги Ольги Валяєвої {book}',
  source: 'Ольга Валяєва, {book}',
  book: { mama: '«Призначення бути мамою»', krizis: '«Жінка, яка приборкала кризу»' },
  scale: {
    freq: { often: 'Часто', sometimes: 'Іноді', rarely: 'Рідко' },
    habit: { often: 'Уже так', sometimes: 'Іноді', rarely: 'Поки інакше' },
  },
  pickHint: 'Обери, що ближче тобі зараз',
  tickHint: 'Познач, що впізнаєш у собі',
  result: 'Мій підсумок',
  resultEmpty: 'Дай відповідь хоча б на одне запитання — підсумок з’явиться тут.',
  scaleCounts: '{a} — {often} · {b} — {sometimes} · {c} — {rarely}',
  start: 'З чого почати — по одному кроку на тиждень',
  allGood: 'Усе позначено «{often}». Тримай цей ритм.',
  pickCounts: 'Опора — {a} · де рости — {b}',
  pickSkipped: ' · поки пропущено — {c}',
  pickGrow: 'Де рости — і перший крок',
  pickAll: 'У всіх парах ти обираєш опору. Тримай цей шлях.',
  tickNone: 'Познач те, що впізнаєш у собі, — підсумок з’явиться тут.',
  tickWay: 'Жіночий шлях для кожної позначки',
  ledgerPlus: 'Поповнила цього тижня',
  ledgerMinus: 'Списала цього тижня',
  ledgerPlusMan: 'Поповнив цього тижня',
  ledgerMinusMan: 'Списав цього тижня',
  ledgerCounts: 'Поповнень — {a} · списань — {b}',
  ledgerAdvice: 'На кожне списання — одне поповнення, а краще два. До балансу цього тижня: ще {n}.',
  ledgerAhead: 'Поповнень більше, ніж списань, — рахунок зростає.',
  ledgerWeek: 'Тиждень з {date}',
  wishCount: 'Бажань — {n} зі 100 · збулося — {done}',
  wishPh: 'Я хочу…',
  wishAdd: 'Додати',
  wishDone: 'Збулося',
  wishUndo: 'Повернути до списку',
  wishGoal: 'Зробити ціллю',
  wishGoalDone: 'Уже в «Моїх цілях»',
  wishGoalToast: 'Бажання — у «Моїх цілях»',
  wishRemove: 'Прибрати',
  wishRemoveAsk: 'Прибрати бажання «{text}»?',
  wishEmpty: 'Поки порожньо — запиши перше бажання.',
  wishHow: 'Як сказати чоловікові про бажання',
  wishHowText: 'Скажи про бажання легко, як прохання, — так чоловікові простіше його виконати: «Поїдемо — чудово. Поки лишаємося — і тут добре. А я хочу…»',
};

const EN = {
  byShort: 'Based on the ideas of Olga Valyaeva’s books',
  verdict: 'Answer',
  by: 'Based on the ideas of Olga Valyaeva’s book {book}',
  source: 'Olga Valyaeva, {book}',
  book: { mama: '“The Purpose of Being a Mother”', krizis: '“The Woman Who Tamed the Crisis”' },
  scale: {
    freq: { often: 'Often', sometimes: 'Sometimes', rarely: 'Rarely' },
    habit: { often: 'Already so', sometimes: 'Sometimes', rarely: 'Still different' },
  },
  pickHint: 'Choose what is closer to you now',
  tickHint: 'Mark what you recognise in yourself',
  result: 'My result',
  resultEmpty: 'Answer at least one question — your result will appear here.',
  scaleCounts: '{a} — {often} · {b} — {sometimes} · {c} — {rarely}',
  start: 'Where to start — one step a week',
  allGood: 'Everything is marked “{often}”. Keep this rhythm.',
  pickCounts: 'Support — {a} · room to grow — {b}',
  pickSkipped: ' · unanswered — {c}',
  pickGrow: 'Room to grow — and the first step',
  pickAll: 'In every pair you choose support. Keep to this path.',
  tickNone: 'Mark what you recognise in yourself — the result will appear here.',
  tickWay: 'The feminine way for each mark',
  ledgerPlus: 'Deposits this week',
  ledgerMinus: 'Withdrawals this week',
  ledgerPlusMan: 'Deposits this week',
  ledgerMinusMan: 'Withdrawals this week',
  ledgerCounts: 'Deposits — {a} · withdrawals — {b}',
  ledgerAdvice: 'For every withdrawal — one deposit, better two. To balance this week: {n} more.',
  ledgerAhead: 'More deposits than withdrawals — the account is growing.',
  ledgerWeek: 'Week from {date}',
  wishCount: 'Wishes — {n} of 100 · came true — {done}',
  wishPh: 'I want…',
  wishAdd: 'Add',
  wishDone: 'Came true',
  wishUndo: 'Back to the list',
  wishGoal: 'Make it a goal',
  wishGoalDone: 'Already in “My goals”',
  wishGoalToast: 'The wish is now in “My goals”',
  wishRemove: 'Remove',
  wishRemoveAsk: 'Remove the wish “{text}”?',
  wishEmpty: 'Empty so far — write down your first wish.',
  wishHow: 'How to tell your husband about a wish',
  wishHowText: 'Share a wish lightly, as a request — that makes it easier for a man to fulfil it: “If we go — wonderful. If we stay for now — it is good here too. And I want…”',
};

export const PACKS = { ru: RU, ua: UA, en: EN };

/** Язык надписей: как у приложения (ua — украинский). */
export function lang() {
  const l = getLang();
  return l === 'ua' || l === 'uk' ? 'ua' : l === 'en' ? 'en' : 'ru';
}

/** Надпись по пути «a.b.c»; vars — подстановки {name}; part — 'woman' | 'man'. Нет на языке — русская. */
export function ct(path, vars = {}, part = 'woman') {
  const pick = (pack) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), pack);
  let v = pick(PACKS[lang()]) ?? pick(RU);
  if (v && typeof v === 'object' && 'woman' in v) v = v[part] || v.woman;
  return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`)) : v;
}
