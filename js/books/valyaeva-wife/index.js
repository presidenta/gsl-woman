import { VALYAEVA_WIFE, PARTS_DONE } from './ru.js';

/* Пересказ «Искусство быть женой и музой» — пункт «Тайного архива» (screens/archive/), у обеих частей приложения:
   книга обращается к женщине, мужчине — чтобы понять её (вступление своё, «{женщине|мужчине}»). Книга выходит
   частями (PARTS_DONE из шести); украинский — после русского целиком, английский — в долгах (docs/PLAN.md). */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пометка там, где перевода ещё нет. */
export const IN_DEVELOPMENT = {
  ua: 'Український переклад — у роботі, поки книга російською.',
  en: 'English version in development — for now the book is in Russian.',
};

/** Пока книга не дописана — честно: сколько частей уже есть. */
const PROGRESS = {
  ru: `Пересказ выходит частями: сейчас — предисловие и часть ${['I', 'I–II', 'I–III', 'I–IV', 'I–V', 'I–VI'][PARTS_DONE - 1]} из шести.`,
};

/** Пункт книги для части приложения ('woman' | 'man') и языка ('ru' | 'ua' | 'en'). */
export function valyaevaWifeItem(side, lang = 'ru') {
  const book = fill(VALYAEVA_WIFE, side === 'man' ? 'man' : 'woman');
  const notes = [IN_DEVELOPMENT[lang], PARTS_DONE < 6 ? PROGRESS.ru : null].filter(Boolean).join(' ');
  return notes ? { ...book, lead: `${notes} ${book.lead}` } : book;
}
