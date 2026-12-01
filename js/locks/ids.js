/* КАКОЙ ЗАМОК У КАКОГО ПУНКТА (README.md). Номера — те же, что строит сервер (planner gsl/locks/catalog.js):
   поменять, что под каким замком, — здесь и там, разделы трогать не нужно. */

/** Папка пункта «Помощи» (itemPlate): комплименты и «Дети» — замок на папку; остальное — без замка (этап 5 — книги). */
export function groupLock(itemKey, i) {
  if (itemKey === 'compliments') return `compliments.${i + 1}`;
  if (itemKey === 'kids') return `kids.${i + 1}`;
  return null;
}
