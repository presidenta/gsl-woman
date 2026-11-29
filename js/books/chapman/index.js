import { CHAPMAN } from './ru.js';

/* Пересказ книги Чепмена «Четыре сезона брака» — пункт «Тайного архива» (screens/archive/). Пока только русский: на
   украинском и английском — с пометкой «в разработке». Род читателя и партнёра в тексте — «{женщине|мужчине}»: у женщины — левая часть, у мужчины — правая. */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пометка там, где перевода ещё нет (владелец 29.11.2026: «книги — в разработке, пока только на русском»). */
export const IN_DEVELOPMENT = {
  ua: 'Українська версія в розробці — поки книга російською.',
  en: 'English version in development — for now the book is in Russian.',
};

/** Пункт книги для части приложения ('woman' | 'man') и языка: на ua/en — русский текст с пометкой «в разработке». */
export function chapmanItem(side, lang = 'ru') {
  const book = fill(CHAPMAN, side === 'man' ? 'man' : 'woman');
  return IN_DEVELOPMENT[lang] ? { ...book, lead: `${IN_DEVELOPMENT[lang]} ${book.lead}` } : book;
}
