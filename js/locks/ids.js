/* КАКОЙ ЗАМОК У КАКОГО ПУНКТА (README.md). Номера — те же, что строит сервер (planner gsl/locks/catalog.js):
   поменять, что под каким замком, — здесь и там, разделы трогать не нужно. */

/** Пункт «Тайного архива» с главами от 4 и больше — книга: замок на каждые 2 главы; короче — замок на пункт целиком. */
export const BOOK_FROM = 4;

/** «Как читать эту книгу» — вступление, не глава: без замка (владелец 04.12.2026: «на эту главу мы замок не ставим»).
    Признак — название первой папки на любом языке. */
const INTRO = /^(как читать|як читати|how to read)/i;
const introOf = (groups) => (INTRO.test(String(groups?.[0]?.title || '')) ? 1 : 0);

/** Книга — есть «Как читать» (Раков «Дура с двумя высшими…»: вступление и две главы — тоже книга, владелец 04.12.2026:
    «снаружи замка не должно быть, потому что внутри 2 главы») или глав от BOOK_FROM. oneLock — пункт с сервера с
    признаком «один замок на всё» (статья «Прикосновения…», владелец 08.12.2026: «она небольшая, один замочек на всю
    книжечку»): не книга, сколько бы в нём ни было папок. */
export const isBook = (groups, oneLock = false) => !oneLock && (introOf(groups) === 1 || (groups?.length || 0) >= BOOK_FROM);

/** Папка пункта «Помощи» (itemPlate): комплименты и «Дети» — замок на папку; книга «Тайного архива» (archive) — замок на
    каждые 2 главы, «Как читать» — без замка; остальное — без замка. groups — все папки пункта. */
export function groupLock(itemKey, i, groups = [], archive = false, oneLock = false) {
  if (itemKey === 'compliments') return `compliments.${i + 1}`;
  if (itemKey === 'kids') return `kids.${i + 1}`;
  if (!archive || !isBook(groups, oneLock)) return null;
  const skip = introOf(groups);
  return i < skip ? null : `archive.${itemKey}.${Math.floor((i - skip) / 2) + 1}`;
}

/** Без замка всегда: памятка «Когда задание не подходит» — про безопасность (владелец 28.12.2026: «там замок надо
    забрать»). То же — planner gsl/locks/catalog.js (ARCHIVE_FREE). */
const FREE = new Set(['notfit']);

/** Пункт «Тайного архива» целиком: короткий (или oneLock) — один замок; книга — null (замки на главах). */
export const itemLock = (itemKey, groups = [], oneLock = false) => (isBook(groups, oneLock) || FREE.has(itemKey) ? null : `archive.${itemKey}`);
