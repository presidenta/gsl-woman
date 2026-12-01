/* Надписи «Честного теста» (README.md) на трёх языках. { woman, man } — у женской и мужской части свои слова
   (владелец 01.12.2026: «Ж: …твой мужчина мечты… / М: …твоя женщина мечты…»). Язык — из <html lang>, как у анкеты. */
import { anketaLang } from '../anketa/texts.js';

const RU = {
  title: {
    woman: 'Честный тест: выберет ли тебя твой мужчина мечты прямо сегодня?',
    man: 'Честный тест: выберет ли тебя твоя женщина мечты прямо сегодня?',
  },
  lead: {
    woman: 'Семь вопросов о том, чего ты хочешь от мужчины и что даёшь взамен. Отвечай честно — внизу сразу итог. Ответы общие с «Единой анкетой партнёра»: отмеченное здесь видно и там.',
    man: 'Семь вопросов о том, чего ты хочешь от женщины и что даёшь взамен. Отвечай честно — внизу сразу итог. Ответы общие с «Единой анкетой партнёра»: отмеченное здесь видно и там.',
  },
  sumTitle: 'Твой честный итог',
  sumEmpty: 'Отметь «Хочу» хотя бы в одном вопросе — итог появится здесь.',
  sumWant: 'Отмечено «Хочу»: {n} из {m}',
  sumCounts: 'баланс — {a} · зона внимания — {b} · перекос — {c}',
  sumSkew: {
    woman: 'Здесь ты хочешь получать, но пока не готова отдавать — начни с этого.',
    man: 'Здесь ты хочешь получать, но пока не готов отдавать — начни с этого.',
  },
  sumAttention: 'Зона внимания — подумай и обсуди:',
  sumBalance: { woman: 'Во всём, что ты хочешь, ты готова отдавать взамен.', man: 'Во всём, что ты хочешь, ты готов отдавать взамен.' },
};

const UA = {
  title: {
    woman: 'Чесний тест: чи обере тебе твій чоловік мрії просто сьогодні?',
    man: 'Чесний тест: чи обере тебе твоя жінка мрії просто сьогодні?',
  },
  lead: {
    woman: 'Сім питань про те, чого ти хочеш від чоловіка і що даєш натомість. Відповідай чесно — внизу одразу підсумок. Відповіді спільні з «Єдиною анкетою партнера»: позначене тут видно й там.',
    man: 'Сім питань про те, чого ти хочеш від жінки і що даєш натомість. Відповідай чесно — внизу одразу підсумок. Відповіді спільні з «Єдиною анкетою партнера»: позначене тут видно й там.',
  },
  sumTitle: 'Твій чесний підсумок',
  sumEmpty: 'Познач «Хочу» хоча б в одному питанні — підсумок з’явиться тут.',
  sumWant: 'Позначено «Хочу»: {n} з {m}',
  sumCounts: 'баланс — {a} · зона уваги — {b} · перекіс — {c}',
  sumSkew: {
    woman: 'Тут ти хочеш отримувати, але поки не готова віддавати — почни з цього.',
    man: 'Тут ти хочеш отримувати, але поки не готовий віддавати — почни з цього.',
  },
  sumAttention: 'Зона уваги — подумай і обговори:',
  sumBalance: { woman: 'У всьому, чого ти хочеш, ти готова віддавати натомість.', man: 'У всьому, чого ти хочеш, ти готовий віддавати натомість.' },
};

const EN = {
  title: {
    woman: 'Honest test: would the man of your dreams choose you today?',
    man: 'Honest test: would the woman of your dreams choose you today?',
  },
  lead: {
    woman: 'Seven questions about what you want from a man and what you give in return. Answer honestly — the result is right below. The answers are shared with the “Unified Partner Questionnaire”: what you mark here is visible there too.',
    man: 'Seven questions about what you want from a woman and what you give in return. Answer honestly — the result is right below. The answers are shared with the “Unified Partner Questionnaire”: what you mark here is visible there too.',
  },
  sumTitle: 'Your honest result',
  sumEmpty: 'Mark “I want” in at least one question — the result will appear here.',
  sumWant: '“I want” marked: {n} of {m}',
  sumCounts: 'balance — {a} · area of attention — {b} · imbalance — {c}',
  sumSkew: {
    woman: 'Here you want to receive but are not yet ready to give — start with this.',
    man: 'Here you want to receive but are not yet ready to give — start with this.',
  },
  sumAttention: 'Area of attention — think it over and discuss:',
  sumBalance: { woman: 'In everything you want, you are ready to give in return.', man: 'In everything you want, you are ready to give in return.' },
};

export const PACKS = { ru: RU, ua: UA, en: EN };

/** Надпись теста; part — woman / man; vars — подстановки {n}. Нет на языке — русская. */
export function ht(key, part = 'woman', vars = {}) {
  const pack = PACKS[anketaLang()];
  let v = pack[key] ?? RU[key];
  if (v && typeof v === 'object') v = v[part] || v.woman;
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
