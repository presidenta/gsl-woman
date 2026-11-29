import { CHAPMAN } from './ru.js';

/* Пересказ книги Чепмена «Четыре сезона брака» — пункт «Тайного архива» (screens/archive/). Пока русский на всех
   языках. Род читателя и партнёра в тексте — «{женщине|мужчине}»: у женщины — левая часть, у мужчины — правая. */

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пункт книги для части приложения ('woman' | 'man'). */
export const chapmanItem = (side) => fill(CHAPMAN, side === 'man' ? 'man' : 'woman');
