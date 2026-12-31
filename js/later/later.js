/* ТЯЖЁЛОЕ — КОГДА ОТКРЫЛИ (README.md; владелец 28.12.2026: «первое открытие приложения — ускорить»).

   Книги и расшифровки — девять десятых всего кода, поэтому грузятся при первом входе в свой раздел. Без интернета их
   отдаёт работник (sw.js).

   PARTS — что грузится позже; NEEDS — какому экрану что нужно до отрисовки. Экран рисуется, когда всё его на месте
   (main.js), поэтому сами экраны об этом не знают. Книги, расшифровки и анкеты — не код, а данные с сервера (js/library/). */

import { getLang } from '../core/i18n.js';
import * as library from '../library/library.js';
import { ARCHIVE_BOOKS } from '../library/books.js';

const PARTS = {
  archive: () => import('../screens/archive/archive.js'),
  charts: () => import('../screens/charts/charts.js'),
  sosEn: () => import('../sos/content-en.js'), // «Скорая помощь» по-английски
  invite: () => import('../anketa/invite.js'), // анкета по чужой ссылке
};
const NEEDS = { archive: ['archive'], charts: ['charts'], anketa: ['invite'], sos: () => (getLang() === 'en' ? ['sosEn'] : []) };
// Чьи тексты приходят с сервера (js/library/): экран ждёт их, а без связи рисуется с тем, что есть
const TEXTS = { archive: ARCHIVE_BOOKS, charts: ['charts'], check: ['sheets'] };
const needs = (route) => { const n = NEEDS[route] || []; return typeof n === 'function' ? n() : n; };

const have = {};
const alone = new Set(); // экраны, чьи тексты не пришли: рисуются с тем, что есть

/** Загруженный модуль; ещё нет — null. */
export const got = (part) => have[part] || null;

/** Всё ли на месте для этого экрана. strict — и тексты тоже; без него экран рисуется с тем, что пришло. */
export const ready = (route, strict = false) => needs(route).every((p) => have[p])
  && ((!strict && alone.has(route)) || library.ready(TEXTS[route] || []));

/** Загрузить всё, что нужно экрану. Нет сети и нет копии на устройстве — исключение. */
export async function load(route) {
  await Promise.all([
    ...needs(route).map(async (p) => { have[p] ??= await PARTS[p](); }),
    library.load(TEXTS[route] || []).then(() => alone.delete(route), () => alone.add(route)),
  ]);
}

/** Экран, который грузится позже, — для router.define: тот же вид, что у обычного. */
export const screen = (part) => ({
  onEnter: () => have[part]?.onEnter?.(),
  render: (view, ctx) => have[part].render(view, ctx),
});
