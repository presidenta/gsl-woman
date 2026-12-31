/* ОДНИ И ТЕ ЖЕ ЛИ ДАННЫЕ — без учёта порядка полей: сервер хранит записи в jsonb и возвращает поля переставленными.
   Сравнение строк «как есть» приняло бы эхо своей же записи за изменение и перерисовало бы экран. */
const canon = (v) => (Array.isArray(v) ? v.map(canon)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
export const sameData = (a, b) => JSON.stringify(canon(a ?? null)) === JSON.stringify(canon(b ?? null));
