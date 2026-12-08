import { h } from '../core/dom.js';
import { POOLS, FIXED, CHAPTERS, BY_KEY } from './catalog.js';
import { SIZES } from './sizes.js';
import * as side from '../side/side.js';

/* ФОТО В ПРИЛОЖЕНИИ (js/photos/, владелец 15.11.2026). Где какие — catalog.js; файлы — assets/photos/NNN.webp
   (tools/photos.py). Вёрстка — как «Архетипы»: портретное фото слева, крупно, текст его обтекает; широкое — во всю
   ширину. Фото не обрезается никогда (ни object-fit, ни рамка с пропорцией) — голова и фигура целиком.
   У каждой части свои фото: место ищется сначала как «ключ.woman» / «ключ.man»; есть такой ключ, но пустой —
   фото нет совсем (чужая роль не подставляется). */

const name = (n) => String(n).padStart(3, '0');

// Номер дня по местному календарю: в полночь фото сменяется у всех мест разом
const dayNo = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

/* Круг по порядку (владелец 16.11.2026: «первый день — одна фотография, второй — совсем другая, третий — где они вместе…
   столько, сколько есть фотографий, а потом по кругу»): с 16.11.2026 каждое место показывает свой ряд с первого кадра,
   по кадру в день, дошло до конца — заново. Порядок кадров — тот, что записан в catalog.js. */
const START = dayNo(new Date(2026, 10, 16));
const mod = (a, n) => ((a % n) + n) % n;

/* ДЕНЬ НА ЭКРАНЕ (16.11.2026, причина «фото не меняется»): фото брались по дате на часах, а администратор листает дни
   стрелками (js/preview/) — день на экране меняется, дата нет, и на всех днях стояла одна картинка. Теперь фото идут
   по дню программы, который показан: у участницы он растёт каждый день сам, у администратора — за стрелками.
   main.js → context() сообщает его перед каждой отрисовкой. Дня ещё нет (старт не задан) — по дате, как раньше. */
let shownDay = null;

/** День программы на экране (1, 2, 3…): с ним фото места — кадр № день по кругу. */
export function useDay(day) {
  shownDay = Number.isInteger(day) && day > 0 ? day : null;
}

// Сколько шагов круга прошло: дата задана (проверки) — по ней; иначе — день на экране; нет дня — по часам
const stepOf = (date) => (date ? dayNo(date) - START : shownDay ? shownDay - 1 : dayNo() - START);

/** Ряд места для части: свой («ключ.часть»), иначе общий; нет ни того, ни другого — null. */
function listOf(table, key, part) {
  const own = `${key}.${part || side.get() || 'woman'}`;
  return own in table ? table[own] : table[key] ?? null;
}

/** Номер фото места key на сегодня (набор меняется по дням) или null. part — 'woman' / 'man', по умолчанию текущая. */
export function pick(key, date, part) {
  const list = listOf(POOLS, key, part);
  if (!list?.length) return null;
  return list[mod(stepOf(date), list.length)];
}

/** Постоянное фото: «Вопросы» / «Библиотека», i — порядковый номер плашки. */
export function fixed(kind, i, part) {
  const list = listOf(FIXED, kind, part);
  return list?.length ? list[i % list.length] : null;
}

/** Постоянное фото плашки по её ключу (BY_KEY: 'archive.touch'), а не по месту в ряду: новые пункты встают в конец
    «Тайного архива», а ряд FIXED по кругу дал бы им чужой кадр. Нет своего — null (тогда — по месту, fixed). */
export function byKey(kind, key, part) {
  return listOf(BY_KEY, `${kind}.${key}`, part);
}

/** Фото главы книжечки «Библиотеки»: номер кадра главы i (с 0) пункта key или null — у главы без фото и у пунктов
    без глав в каталоге (CHAPTERS). */
export function chapter(key, i, part) {
  return listOf(CHAPTERS, key, part)?.[i] ?? null;
}

/** Узел фото по номеру: портретное — слева с обтеканием, широкое — во всю ширину. Нет файла — null. */
export function photo(n, cls = '') {
  if (n == null) return null;
  const id = name(n);
  const size = SIZES[id];
  if (!size) return null;
  const [w, hgt] = size;
  const wide = w / hgt > 1.15;
  return h('img', {
    class: `photo ${wide ? 'photo--wide' : 'photo--side'} ${cls}`.trim(),
    src: `./assets/photos/${id}.webp`,
    width: String(w),
    height: String(hgt),
    alt: '',
    loading: 'lazy',
    decoding: 'async',
  });
}

/** Фото места на сегодня: photo(pick(key)). */
export const photoOf = (key, cls) => photo(pick(key), cls);
