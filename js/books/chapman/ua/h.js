/* Помічники українського переказу «Чотири пори року в шлюбі» — ті самі, що в ../parts/h.js, з українськими назвами
   розділів. Рід читача й партнера — «{жінці|чоловікові}», підставляє ../index.js. */

export const p = (...texts) => texts.map((text) => ({ text }));

/** Розділ з абзаців. */
export const plain = (title, ...texts) => ({ title, unit: null, list: 'plain', entries: p(...texts) });

/** Розділ-список: рядки 'текст' або ['текст', 'пояснення']. */
export const list = (title, kind, rows) => ({
  title, unit: null, list: kind,
  entries: rows.map((r) => (Array.isArray(r) ? { text: r[0], note: r[1] } : { text: r })),
});

/** Таблиця пори року за Чепменом. */
export const table = (rows) => list('Коротко про пору року — за таблицею Гері Чепмена', 'ul', rows);

/** «Погляд психолога» — що стоїть за розділом. */
export const deeper = (...texts) => plain('Погляд психолога: що за цим стоїть', ...texts);

/** Практика — пронумеровані кроки. */
export const practice = (title, rows) => list(`Практика: ${title}`, 'ol', rows);

/** Питання собі та вам обом. */
export const questions = (rows) => list('Питання собі та вам обом', 'ul', rows);
