import { CHAPMAN } from './ru.js';
import { CHAPMAN_UA } from './ua.js';

/* Пересказ книги Чепмена «Четыре сезона брака» — пункт «Тайного архива» (screens/archive/). Русский и украинский
   (ua/, 29.11.2026); на английском — русский текст с пометкой «в разработке» (перевод — в долгах docs/PLAN.md).
   Род читателя и партнёра в тексте — «{женщине|мужчине}»: у женщины — левая часть, у мужчины — правая. */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пометка там, где перевода ещё нет (владелец 29.11.2026: «английский пока в разработке»). */
export const IN_DEVELOPMENT = {
  en: 'English version in development — for now the book is in Russian.',
};

/** Пункт книги для части приложения ('woman' | 'man') и языка ('ru' | 'ua' | 'en'). */
export function chapmanItem(side, lang = 'ru') {
  const book = fill(lang === 'ua' ? CHAPMAN_UA : CHAPMAN, side === 'man' ? 'man' : 'woman');
  return IN_DEVELOPMENT[lang] ? { ...book, lead: `${IN_DEVELOPMENT[lang]} ${book.lead}` } : book;
}
