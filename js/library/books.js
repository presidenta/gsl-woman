import { get, want } from './library.js';
import { getLang } from '../core/i18n.js';

/* ПЕРЕСКАЗЫ КНИГ — пункты «Тайного архива» (screens/archive/) и плашки «Дети» (js/kids-guide/). Русский и украинский; на
   английском — русский текст с пометкой. Род читателя в тексте — «{женщине|мужчине}»: у женщины — левая часть, у мужчины —
   правая. Сами тексты — на сервере (library.js). */

/** Книги «Тайного архива» по порядку: Чепмен, за ним Валяева. */
export const ARCHIVE_BOOKS = ['chapman', 'valyaevawoman', 'valyaevawife', 'valyaevamama', 'valyaevacrisis'];

/** Адрес книги о детях: она живёт в плашке «Дети» «Артефактов» (владелец 01.12.2026: «чтобы не лежали в двух местах»). */
export const KIDS_HEART_HREF = '#/goals?open=kidsheart';

const NOTE = { en: 'English version in development — for now the book is in Russian.' };
// Замок открыли, а глава ещё едет с сервера: придёт — экран обновится сам
const COMING = { ru: 'Глава загружается…', ua: 'Розділ завантажується…', en: 'The chapter is loading…' };

const pick = (s, side) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, woman, man) => (side === 'man' ? man : woman));

function fill(x, side) {
  if (Array.isArray(x)) return x.map((y) => fill(y, side));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v, side)]));
  return typeof x === 'string' ? pick(x, side) : x;
}

/** Пункт книги для части приложения ('woman' | 'man') и языка; книга ещё не загружена — null. */
export function bookItem(pack, side, lang = getLang()) {
  const data = get(pack, lang);
  if (!data) { want(pack, lang); return null; }
  const book = fill(data, side);
  const groups = book.groups.map((g) => (g.closed ? { ...g, entries: [{ text: COMING[lang] || COMING.ru }] } : g));
  return { ...book, groups, ...(NOTE[lang] ? { lead: `${NOTE[lang]} ${book.lead}` } : {}) };
}

/** Вершина «Лестницы гнева» — дословно из главы 10 (памятка в практиках, js/kids-practice/). */
export const ladderTop = (lang) => get('kidsheart', lang)?.ladderTop || '';
