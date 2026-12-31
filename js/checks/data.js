import { read, write, untracked } from '../core/store.js';
import { sheet } from '../library/library.js';
import { lang } from './texts.js';

/* ДАННЫЕ АНКЕТ (README.md). Сами анкеты приходят с сервера (js/library/); ответы — ключ хранилища «checks»: объект «id анкеты →
   ответы», уходит на сервер и на другие телефоны (sync/sync.js, вид checks) и в копию на почту.
   Ответы по видам: scale/pick — { answers: { key: значение } }; tick — { ticked: { key: true } };
   ledger — { week: 'YYYY-MM-DD', plus: { key: true }, minus: { key: true } }; wishes — { items: [{ id, group, text, done, goal }] }. */

export const KEY = 'checks';

/** Анкеты на языке приложения; part — 'woman' | 'man' (только видимые этой части). */
export function list(part) {
  return (sheet('checks', lang()) || []).filter((c) => c.parts.includes(part));
}

/** Одна анкета по id (на языке приложения), видимая части. */
export function byId(id, part) {
  return list(part).find((c) => c.id === id) || null;
}

/** Пункты анкеты для части: пункт с полем parts виден только этим частям; profile 'single' (в поиске) — без пунктов с
    skip и со своими словами шага (step.single). */
export function itemsOf(check, part, profile = null) {
  return (check.items || []).filter((i) => (!i.parts || i.parts.includes(part)) && !i.skip?.includes(profile))
    .map((i) => (i.step?.single ? { ...i, step: profile === 'single' ? i.step.single : i.step.woman } : i));
}

/** Сколько ответов нужно для вывода: две трети вопросов (28.12.2026: вывод появлялся после одного). */
export const enough = (n) => Math.ceil((n * 2) / 3);

/** Ответы анкеты (с учётом прочитанного — для живого блока). */
export function get(id) {
  const all = read(KEY, {});
  return (all && typeof all === 'object' && all[id]) || {};
}

/** Ответы, прочитанные мимо учёта (для полей, которые живут сами). */
export function peek(id) {
  return untracked(() => get(id));
}

/** Записать ответы анкеты целиком. */
export function put(id, value) {
  const all = untracked(() => read(KEY, {})) || {};
  write(KEY, { ...all, [id]: { ...value, at: new Date().toISOString() } });
}

/** Поправить ответы анкеты: fn получает копию и возвращает новую. */
export function change(id, fn) {
  put(id, fn(structuredClone(peek(id))));
}

/** Понедельник недели даты — 'YYYY-MM-DD' (неделя счёта доверия). */
export function weekOf(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
}

/* ---------- Итоги (без экрана — проверяются в tests/checks.test.js) ---------- */

/** Шкала: { counts: { often, sometimes, rarely }, grow: [пункт] } — сначала «Редко», потом «Иногда». */
export function scaleResult(items, answers = {}) {
  const counts = { often: 0, sometimes: 0, rarely: 0 };
  for (const i of items) if (answers[i.key] in counts) counts[answers[i.key]] += 1;
  const grow = [...items.filter((i) => answers[i.key] === 'rarely'), ...items.filter((i) => answers[i.key] === 'sometimes')];
  return { counts, answered: counts.often + counts.sometimes + counts.rarely, grow };
}

/** Пары: { a, b, skipped, grow: [пункт с выбором b] }. */
export function pickResult(items, answers = {}) {
  const a = items.filter((i) => answers[i.key] === 'a').length;
  const grow = items.filter((i) => answers[i.key] === 'b');
  const skipped = items.filter((i) => !i.when && !['a', 'b'].includes(answers[i.key])).length; // с условием (when) — вопрос может быть лишним
  return { a, b: grow.length, skipped, grow };
}

/** Отметки: отмеченные пункты по порядку анкеты. */
export function tickResult(items, ticked = {}) {
  return items.filter((i) => ticked[i.key]);
}

/** Счёт доверия: { plus, minus, need } — need: сколько пополнений ещё до «одно на каждое списание». */
export function ledgerResult(value = {}) {
  const plus = Object.values(value.plus || {}).filter(Boolean).length;
  const minus = Object.values(value.minus || {}).filter(Boolean).length;
  return { plus, minus, need: Math.max(0, minus - plus) };
}
