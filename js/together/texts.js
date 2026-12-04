import { getLang } from '../core/i18n.js';
import * as side from '../side/side.js';

/* Надписи «Общих анкет» пары (README.md) на трёх языках. { woman, man } — у женской и мужской части свои слова.
   Правило приложения — только положительные слова, без «не / нет / без». Подстановки: {name}, {n}, {a}, {b}. */

const RU = {
  tab: 'Анкеты',
  intro: 'Каждый проходит анкеты сам — здесь ваш общий итог: что вы выбрали вместе и где видите по-разному. Разное — тема для спокойного разговора.',
  anketa: {
    title: 'Единая анкета партнёра — наш итог',
    open: 'Открыть анкету',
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
    wait: 'Появится, когда вы оба пройдёте анкету «Пять языков любви».',
    open: 'Открыть «Пять языков любви»',
  },
  chakra: {
    title: 'Чек-лист «7 чакр в паре» — у вас дома',
    sum: 'Ответили оба: {n} · совпало {a} · по-разному {b}',
    same: 'Совпало',
    apart: 'По-разному',
    you: 'Ты',
    wait: 'Появится, когда вы оба ответите на блок «У вас дома» (режим «Живём вместе»): «Артефакты» → «Анкеты».',
    open: 'Открыть чек-лист',
  },
  charts: {
    title: 'Карты рождения пары',
    lead: 'Пифагор, Матрица Ладини, Human Design — каждого из вас и вас двоих.',
    open: 'Открыть карты пары',
    waitMine: 'Впиши свою дату рождения в «Единой анкете» — и карты пары посчитаются.',
    waitTheirs: 'Карты пары посчитаются, когда {name} впишет дату рождения в «Единой анкете».',
    fromPair: 'из «Совместных квестов»',
  },
  intim: {
    title: 'Интим 18⁺ — совпадения',
    lead: 'Только то, что выбрали вы оба.',
    count: 'Совпало: {n}',
    open: 'Открыть карту желаний',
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
    title: 'Єдина анкета партнера — наш підсумок',
    open: 'Відкрити анкету',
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
    wait: 'З’явиться, коли ви обоє пройдете анкету «П’ять мов любові».',
    open: 'Відкрити «П’ять мов любові»',
  },
  chakra: {
    title: 'Чек-лист «7 чакр у парі» — у вас вдома',
    sum: 'Відповіли обоє: {n} · збіглося {a} · по-різному {b}',
    same: 'Збіглося',
    apart: 'По-різному',
    you: 'Ти',
    wait: 'З’явиться, коли ви обоє відповісте на блок «У вас вдома» (режим «Живемо разом»): «Артефакти» → «Анкети».',
    open: 'Відкрити чек-лист',
  },
  charts: {
    title: 'Карти народження пари',
    lead: 'Піфагор, Матриця Ладіні, Human Design — кожного з вас і вас двох.',
    open: 'Відкрити карти пари',
    waitMine: 'Впиши свою дату народження в «Єдиній анкеті» — і карти пари порахуються.',
    waitTheirs: 'Карти пари порахуються, коли {name} впише дату народження в «Єдиній анкеті».',
    fromPair: 'зі «Спільних квестів»',
  },
  intim: {
    title: 'Інтим 18⁺ — збіги',
    lead: 'Лише те, що обрали ви обоє.',
    count: 'Збіглося: {n}',
    open: 'Відкрити карту бажань',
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
    title: 'Unified Partner Questionnaire — our result',
    open: 'Open the questionnaire',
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
    wait: 'Appears once you both complete “The Five Love Languages”.',
    open: 'Open “The Five Love Languages”',
  },
  chakra: {
    title: 'Checklist “7 chakras in a couple” — at your home',
    sum: 'Both answered: {n} · matched {a} · different {b}',
    same: 'Matched',
    apart: 'Different',
    you: 'You',
    wait: 'Appears once you both answer the “At your home” block (mode “Living together”): “Artifacts” → “Questionnaires”.',
    open: 'Open the checklist',
  },
  charts: {
    title: 'Birth charts of the couple',
    lead: 'Pythagoras, Ladini Matrix, Human Design — each of you and the two of you.',
    open: 'Open the couple’s charts',
    waitMine: 'Enter your date of birth in the “Unified Questionnaire” — and the couple’s charts will be calculated.',
    waitTheirs: 'The couple’s charts will be calculated once {name} enters a date of birth in the “Unified Questionnaire”.',
    fromPair: 'from “Joint quests”',
  },
  intim: {
    title: 'Intimacy 18⁺ — matches',
    lead: 'Only what you both chose.',
    count: 'Matched: {n}',
    open: 'Open the wish map',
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
