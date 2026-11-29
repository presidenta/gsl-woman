import { read, write } from '../core/store.js';

/* ПРАКТИКИ ПО КНИГЕ «ПЯТЬ ПУТЕЙ К СЕРДЦУ РЕБЁНКА» — данные (владелец 29.11.2026: «практики в детских кабинетах
   обязательно: сосуд от 0 до 10, выбор из двух, лестница гнева»). Хранятся на устройстве родителя (ключ kids-practice),
   а не в общих записях семьи: новые виды записей потребовали бы правки сервера.

   kids-practice = { 'семья:ребёнок': { vessel: { 'неделя': 0…10 }, hour: { 'неделя': true }, choices: [{ lang, at }] } }
   Неделя — дата её понедельника (ГГГГ-ММ-ДД, по местному времени). */

const KEY = 'kids-practice';
export const LANGS = ['touch', 'words', 'time', 'gifts', 'help'];

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Понедельник недели даты (ГГГГ-ММ-ДД). */
export function weekOf(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return iso(d);
}

/** Понедельники n прошлых недель — от ближней к дальней (без текущей). */
export function pastWeeks(n, date = new Date()) {
  const out = [];
  const [y, m, d] = weekOf(date).split('-').map(Number);
  for (let i = 1; i <= n; i++) out.push(iso(new Date(y, m - 1, d - 7 * i)));
  return out;
}

const all = () => read(KEY, {}) || {};
const idOf = (circleId, kidId) => `${circleId}:${kidId}`;

export function stateOf(circleId, kidId) {
  const s = all()[idOf(circleId, kidId)] || {};
  return { vessel: s.vessel || {}, hour: s.hour || {}, choices: Array.isArray(s.choices) ? s.choices : [] };
}

function save(circleId, kidId, change) {
  const data = all();
  const id = idOf(circleId, kidId);
  data[id] = change(stateOf(circleId, kidId));
  write(KEY, data);
}

export function setVessel(circleId, kidId, n, date = new Date()) {
  const v = Math.max(0, Math.min(10, Math.round(Number(n))));
  save(circleId, kidId, (s) => ({ ...s, vessel: { ...s.vessel, [weekOf(date)]: v } }));
}

export function toggleHour(circleId, kidId, date = new Date()) {
  const w = weekOf(date);
  save(circleId, kidId, (s) => {
    const hour = { ...s.hour };
    if (hour[w]) delete hour[w];
    else hour[w] = true;
    return { ...s, hour };
  });
}

export function addChoice(circleId, kidId, lang, date = new Date()) {
  if (!LANGS.includes(lang)) return;
  save(circleId, kidId, (s) => ({ ...s, choices: [...s.choices, { lang, at: date.toISOString() }] }));
}

export function undoChoice(circleId, kidId) {
  save(circleId, kidId, (s) => ({ ...s, choices: s.choices.slice(0, -1) }));
}

/** Сколько раз выбран каждый язык. */
export function countsOf(choices) {
  const c = Object.fromEntries(LANGS.map((l) => [l, 0]));
  for (const x of choices) if (x.lang in c) c[x.lang]++;
  return c;
}

/** Языки-лидеры (при равенстве — несколько); пусто, если выборов нет. */
export function leadersOf(choices) {
  const c = countsOf(choices);
  const max = Math.max(...Object.values(c));
  return max ? LANGS.filter((l) => c[l] === max) : [];
}

/** Сколько из последних 4 недель (с текущей) был «наш час». */
export function hoursLast4(hour, date = new Date()) {
  return [weekOf(date), ...pastWeeks(3, date)].filter((w) => hour[w]).length;
}
