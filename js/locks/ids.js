/* КАКОЙ ЗАМОК У КАКОГО ПУНКТА (README.md). Номера — те же, что строит сервер (planner gsl/locks/catalog.js):
   поменять, что под каким замком, — здесь и там, разделы трогать не нужно. */

/** Книга — пункт «Тайного архива» с главами от 4 и больше: замок на каждые 2 главы; короче — замок на пункт целиком. */
export const BOOK_FROM = 4;

/** Папка пункта «Помощи» (itemPlate): комплименты и «Дети» — замок на папку; книга «Тайного архива» (archive) — замок на
    каждые 2 главы; остальное — без замка. n — сколько папок у пункта. */
export function groupLock(itemKey, i, n = 0, archive = false) {
  if (itemKey === 'compliments') return `compliments.${i + 1}`;
  if (itemKey === 'kids') return `kids.${i + 1}`;
  if (archive && n >= BOOK_FROM) return `archive.${itemKey}.${Math.floor(i / 2) + 1}`;
  return null;
}

/** Пункт «Тайного архива» целиком: короткий — один замок; книга — null (замки на главах). */
export const itemLock = (itemKey, n) => (n < BOOK_FROM ? `archive.${itemKey}` : null);
