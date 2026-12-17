import { TEXTS } from './texts.js';

/* Четыре вопроса выходного (владелец 29.11.2026: «три ключевых вопроса остаются — как мы, тема, наши шаги; дело —
   обязательно каждые выходные, искренне; остальные вопросы — каждые выходные другой»):
   1. «Как мы» — через неделю: вопрос Чепмена «от 0 до 10…» и «что было хорошо у нас на этой неделе»;
   2. «Тема недели» — один вопрос темы (сервер gsl/talks/): тема меняется каждую неделю, на следующем круге из 24 недель —
      следующий вопрос той же темы;
   3. «Мой шаг» — вопрос Чепмена «что я могу сделать на этой неделе…»;
   4. «Дело» — каждые выходные: ей — его дело, ему — её жизнь и её дела; ниже — «Или так:» вопрос Ольги Валяевой. */

export const textsOf = (lang) => TEXTS[lang] || TEXTS.ru;

/** Список вопросов: [{ label, text, note? }]. week — неделя программы (с 1), talk — тема недели ({ title, questions }). */
export function weekendQuestions({ week, talk, side, lang }) {
  const T = textsOf(lang);
  const w = Math.max(1, week || 1);
  const qs = talk?.questions || [];
  const lap = Math.floor((w - 1) / 24); // круг программы — 24 темы
  const theme = qs.length ? qs[lap % qs.length] : null;
  return [
    { label: T.how, ...T.howAlt[(w - 1) % 2] },
    theme ? { label: `${T.theme}: ${talk.title}`, text: theme } : null,
    { label: T.step, ...T.stepQ },
    { ...T.deed[side === 'man' ? 'man' : 'woman'], or: { label: T.or, ...T.deedOr } },
  ].filter(Boolean);
}
