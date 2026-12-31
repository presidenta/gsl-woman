import { getLang } from '../core/i18n.js';
import * as side from '../side/side.js';

/* Надписи «Общих анкет» пары (README.md) на трёх языках. { woman, man } — у женской и мужской части свои слова.
   Правило приложения — только положительные слова, без «не / нет / без». Подстановки: {name}, {n}, {a}, {b}. */

const RU = {
  tab: 'Анкеты',
  intro: 'Каждый проходит анкеты сам — здесь ваш общий итог: что вы выбрали вместе и где видите по-разному. Разное — тема для спокойного разговора.',
  anketa: {
    title: 'Главная анкета для двоих — наш итог',
    waitMine: 'Заполни свою «Главную анкету для двоих» — и здесь появится ваш общий итог.',
    waitTheirs: 'Общий итог появится, когда {name} заполнит свою анкету.',
    fill: 'Заполнить свою анкету',
  },
  love: {
    title: 'Пять языков любви',
    mine: 'Твой язык любви',
    theirs: { woman: 'Язык любви: {name}', man: 'Язык любви: {name}' },
    selfMine: 'По твоей анкете',
    seenMine: 'Как видит {name}',
    selfTheirs: { woman: 'По его анкете', man: 'По её анкете' },
    seenTheirs: 'Как видишь ты',
    same: 'Совпало ✓',
    near: 'Близко: один язык общий',
    apart: 'Видите по-разному — обсудите',
    shared: 'Общие у вас: {list}',
    sharedApart: 'Ваши главные языки разные — так бывает часто: важно знать язык второго.',
    why: 'Языки любви у партнёров часто разные — это нормально. Важно другое: знает ли каждый язык второго и говорит ли на нём.',
    tip: '{list} — так {name} лучше всего чувствует твою любовь.',
    waitMine: 'Пройди анкету «Пять языков любви» — и здесь появится, как вы знаете языки друг друга.',
    waitTheirs: 'Итог появится, когда {name} пройдёт анкету «Пять языков любви».',
    fill: 'Пройти свою анкету',
  },
  chakra: {
    title: 'Чек-лист «7 чакр в паре» — у вас дома',
    sum: 'Ответили оба: {n} · совпало {a} · по-разному {b}',
    same: 'Совпало',
    apart: 'По-разному',
    you: 'Ты',
    waitMine: 'Ответь на блок «У вас дома» в чек-листе «7 чакр в паре» — и здесь появится, где вы совпали.',
    waitTheirs: 'Итог появится, когда {name} ответит на блок «У вас дома».',
    fill: 'Ответить в чек-листе',
  },
  charts: {
    title: 'Карты рождения пары',
    lead: 'Пифагор, Матрица Ладини, Human Design — каждого из вас и вас двоих.',
    open: 'Открыть карты пары',
    waitMine: 'Впиши свою дату рождения в «Главной анкете для двоих» — и карты пары посчитаются.',
    waitTheirs: 'Карты пары посчитаются, когда {name} впишет дату рождения в «Главной анкете для двоих».',
    fromPair: 'из «Совместных квестов»',
    fill: 'Вписать дату рождения',
  },
  family: {
    woman: 'Вы в паре: {name} сразу станет вторым родителем — общий чат, дети и их задания у вас обоих.',
    man: 'Вы в паре: {name} сразу станет вторым родителем — общий чат, дети и их задания у вас обоих.',
  },
};

const UA = {
  tab: 'Анкети',
  intro: 'Кожен проходить анкети сам — тут ваш спільний підсумок: що ви обрали разом і де бачите по-різному. Різне — тема для спокійної розмови.',
  anketa: {
    title: 'Головна анкета для двох — наш підсумок',
    waitMine: 'Заповни свою «Головну анкету для двох» — і тут з’явиться ваш спільний підсумок.',
    waitTheirs: 'Спільний підсумок з’явиться, коли {name} заповнить свою анкету.',
    fill: 'Заповнити свою анкету',
  },
  love: {
    title: 'П’ять мов любові',
    mine: 'Твоя мова любові',
    theirs: { woman: 'Мова любові: {name}', man: 'Мова любові: {name}' },
    selfMine: 'За твоєю анкетою',
    seenMine: 'Як бачить {name}',
    selfTheirs: { woman: 'За його анкетою', man: 'За її анкетою' },
    seenTheirs: 'Як бачиш ти',
    same: 'Збіглося ✓',
    near: 'Близько: одна мова спільна',
    apart: 'Бачите по-різному — обговоріть',
    shared: 'Спільні у вас: {list}',
    sharedApart: 'Ваші головні мови різні — так буває часто: важливо знати мову другого.',
    why: 'Мови любові в партнерів часто різні — це нормально. Важливо інше: чи знає кожен мову другого й чи говорить нею.',
    tip: '{list} — так {name} найкраще відчуває твою любов.',
    waitMine: 'Пройди анкету «П’ять мов любові» — і тут з’явиться, як ви знаєте мови одне одного.',
    waitTheirs: 'Підсумок з’явиться, коли {name} пройде анкету «П’ять мов любові».',
    fill: 'Пройти свою анкету',
  },
  chakra: {
    title: 'Чек-лист «7 чакр у парі» — у вас вдома',
    sum: 'Відповіли обоє: {n} · збіглося {a} · по-різному {b}',
    same: 'Збіглося',
    apart: 'По-різному',
    you: 'Ти',
    waitMine: 'Відповідай на блок «У вас вдома» в чек-листі «7 чакр у парі» — і тут з’явиться, де ви збіглися.',
    waitTheirs: 'Підсумок з’явиться, коли {name} відповість на блок «У вас вдома».',
    fill: 'Відповісти в чек-листі',
  },
  charts: {
    title: 'Карти народження пари',
    lead: 'Піфагор, Матриця Ладіні, Human Design — кожного з вас і вас двох.',
    open: 'Відкрити карти пари',
    waitMine: 'Впиши свою дату народження в «Головній анкеті для двох» — і карти пари порахуються.',
    waitTheirs: 'Карти пари порахуються, коли {name} впише дату народження в «Головній анкеті для двох».',
    fromPair: 'зі «Спільних квестів»',
    fill: 'Вписати дату народження',
  },
  family: {
    woman: 'Ви в парі: {name} одразу стане другим із батьків — спільний чат, діти та їхні завдання у вас обох.',
    man: 'Ви в парі: {name} одразу стане другим із батьків — спільний чат, діти та їхні завдання у вас обох.',
  },
};

const EN = {
  tab: 'Questionnaires',
  intro: 'Each of you fills in the questionnaires on your own — here is your shared result: what you chose together and where you see things differently. Differences are a topic for a calm talk.',
  anketa: {
    title: 'Main questionnaire for two — our result',
    waitMine: 'Fill in your “Main questionnaire for two” — and your shared result will appear here.',
    waitTheirs: 'Your shared result appears once {name} fills in their questionnaire.',
    fill: 'Fill in my questionnaire',
  },
  love: {
    title: 'The Five Love Languages',
    mine: 'Your love language',
    theirs: { woman: 'Love language: {name}', man: 'Love language: {name}' },
    selfMine: 'By your questionnaire',
    seenMine: 'As {name} sees it',
    selfTheirs: { woman: 'By his questionnaire', man: 'By her questionnaire' },
    seenTheirs: 'As you see it',
    same: 'A match ✓',
    near: 'Close: one language in common',
    apart: 'You see it differently — talk it over',
    shared: 'You share: {list}',
    sharedApart: 'Your main languages differ — that is common: what matters is knowing the other’s language.',
    why: 'Partners often have different love languages — that is normal. What matters is whether each knows the other’s language and speaks it.',
    tip: '{list} — this is how {name} feels your love best.',
    waitMine: 'Take “The Five Love Languages” — and here you will see how well you know each other’s languages.',
    waitTheirs: 'The result appears once {name} takes “The Five Love Languages”.',
    fill: 'Take my questionnaire',
  },
  chakra: {
    title: 'Checklist “7 chakras in a couple” — at your home',
    sum: 'Both answered: {n} · matched {a} · different {b}',
    same: 'Matched',
    apart: 'Different',
    you: 'You',
    waitMine: 'Answer the “At your home” block of the “7 chakras in a couple” checklist — and here you will see where you match.',
    waitTheirs: 'The result appears once {name} answers the “At your home” block.',
    fill: 'Answer the checklist',
  },
  charts: {
    title: 'Birth charts of the couple',
    lead: 'Pythagoras, Ladini Matrix, Human Design — each of you and the two of you.',
    open: 'Open the couple’s charts',
    waitMine: 'Enter your date of birth in the “Main questionnaire for two” — and the couple’s charts will be calculated.',
    waitTheirs: 'The couple’s charts will be calculated once {name} enters a date of birth in the “Main questionnaire for two”.',
    fromPair: 'from “Joint quests”',
    fill: 'Enter my date of birth',
  },
  family: {
    woman: 'You are a couple: {name} becomes the second parent right away — a shared chat, the children and their tasks for you both.',
    man: 'You are a couple: {name} becomes the second parent right away — a shared chat, the children and their tasks for you both.',
  },
};

export const PACKS = { ru: RU, ua: UA, en: EN };

/** Надпись по ключу «a.b»; у пары слов { woman, man } — своей части. Нет на языке — русская. */
export function gt(key, vars = {}) {
  const pick = (pack) => key.split('.').reduce((x, k) => (x == null ? x : x[k]), pack);
  let v = pick(PACKS[getLang()] || RU);
  if (v == null) v = pick(RU);
  if (v && typeof v === 'object') v = v[side.get() === 'man' ? 'man' : 'woman'] ?? v.woman;
  return String(v ?? key).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
