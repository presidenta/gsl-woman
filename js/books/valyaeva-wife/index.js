import { VALYAEVA_WIFE } from './ru.js';
import { VALYAEVA_WIFE_UA } from './ua.js';

/* Пересказ «Искусство быть женой и музой» — пункт «Тайного архива» (screens/archive/), у обеих частей приложения:
   книга обращается к женщине, мужчине — чтобы понять её (вступление своё, «{женщине|мужчине}»). Украинский — свой
   перевод (ua.js + ua/, сверен словарём D:\Словари\uk_UA); на английском — пока русский текст с пометкой (docs/PLAN.md). */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пометка там, где перевода ещё нет. */
export const IN_DEVELOPMENT = {
  en: 'English version in development — for now the book is in Russian.',
};

/** Пункт книги для части приложения ('woman' | 'man') и языка ('ru' | 'ua' | 'en'). */
export function valyaevaWifeItem(side, lang = 'ru') {
  const book = fill(lang === 'ua' ? VALYAEVA_WIFE_UA : VALYAEVA_WIFE, side === 'man' ? 'man' : 'woman');
  return IN_DEVELOPMENT[lang] ? { ...book, lead: `${IN_DEVELOPMENT[lang]} ${book.lead}` } : book;
}
