import { KIDS_HEART } from './ru.js';

/* Пересказ «Пять путей к сердцу ребёнка» — пункт «Тайного архива» и раздела «Дети». Пока русский на всех языках.
   Род читателя — «{женщине|мужчине}»: у женщины — левая часть, у мужчины — правая. */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

export const kidsHeartItem = (side) => fill(KIDS_HEART, side === 'man' ? 'man' : 'woman');

/** Адрес книги в «Тайном архиве» — сюда ведут «Скорая помощь» и раздел «Дети». */
export const KIDS_HEART_HREF = '#/archive?open=kidsheart';
