/* Помощники книги-пересказа «Четыре сезона брака» (js/books/chapman/). Глава — папка «Помощи»: абзацы — list: 'plain';
   разделы главы — sections. Род читателя и партнёра — «{женщине|мужчине}», подставляет index.js по части приложения. */

export const p = (...texts) => texts.map((text) => ({ text }));

/** Раздел из абзацев. */
export const plain = (title, ...texts) => ({ title, unit: null, list: 'plain', entries: p(...texts) });

/** Раздел-список: строки 'текст' или ['текст', 'пояснение']. */
export const list = (title, kind, rows) => ({
  title, unit: null, list: kind,
  entries: rows.map((r) => (Array.isArray(r) ? { text: r[0], note: r[1] } : { text: r })),
});

/** Таблица сезона по Чепмену. */
export const table = (rows) => list('Коротко о сезоне — по таблице Гари Чепмена', 'ul', rows);

/** «Взгляд психолога» — что стоит за главой. */
export const deeper = (...texts) => plain('Взгляд психолога: что за этим стоит', ...texts);

/** Практика — пронумерованные шаги. */
export const practice = (title, rows) => list(`Практика: ${title}`, 'ol', rows);

/** Вопросы себе и паре. */
export const questions = (rows) => list('Вопросы себе и вам двоим', 'ul', rows);
