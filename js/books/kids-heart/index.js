import { KIDS_HEART } from './ru.js';
import { KIDS_HEART_UA } from './ua.js';

/* Пересказ «Пять путей к сердцу ребёнка» — пункт «Тайного архива» и раздела «Дети». Русский и украинский (владелец
   29.11.2026: «переведи на украинский на профессиональном уровне; английский пока в разработке»); на английском —
   русский текст с пометкой «в разработке» (перевод — в долгах docs/PLAN.md).
   Род читателя — «{женщине|мужчине}»: у женщины — левая часть, у мужчины — правая. */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пометка над книгой там, где перевода ещё нет. */
export const IN_DEVELOPMENT = { en: 'English version in development — for now the book is in Russian.' };

const bookOf = (lang) => (lang === 'ua' ? KIDS_HEART_UA : KIDS_HEART);

/** Пункт книги для части приложения ('woman' | 'man') и языка ('ru' | 'ua' | 'en'). */
export function kidsHeartItem(side, lang = 'ru') {
  const book = fill(bookOf(lang), side === 'man' ? 'man' : 'woman');
  return IN_DEVELOPMENT[lang] ? { ...book, lead: `${IN_DEVELOPMENT[lang]} ${book.lead}` } : book;
}

/** Вершина «Лестницы гнева» — дословно из главы 10 (памятка в практиках, js/kids-practice/). */
export function ladderTop(lang = 'ru') {
  return bookOf(lang).groups.flatMap((g) => g.sections || []).find((s) => s.ladder).entries[0].text;
}

/** Адрес книги в «Тайном архиве» — сюда ведут «Скорая помощь» и раздел «Дети». */
// Книга живёт в плашке «Дети» «Артефактов» (js/kids-guide/, владелец 01.12.2026: «чтобы не лежали в двух разных местах»)
export const KIDS_HEART_HREF = '#/goals?open=kidsheart';
