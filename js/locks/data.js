import { request } from '../account/session.js';
import { read, write, writeQuiet, subscribe } from '../core/store.js';
import { isoDate } from '../core/dates.js';

/* ДАННЫЕ КЛЮЧЕЙ И ЗАМКОВ (README.md). Сервер — planner gsl/locks/ (/api/gsl/locks…). Состояние: { on, keys, streak,
   open: { замок: до когда | null }, sections, catalog }. Пока замки выключены (on: false) — всё открыто, ключей нет.
   Кэш — на телефоне: без сети показывается последнее известное. */

const KEY = 'locks';
const DAY_KEY = 'locks-day'; // последний день квеста, о котором уже сказали серверу

let state = read(KEY, null);
const events = new Set();
/** Подписка на события ключей: fn({ kind: 'key' | 'opened', id?, title? }). Новости (js/news/) пишут их в ленту. */
export const onEvent = (fn) => { events.add(fn); return () => events.delete(fn); };
const emit = (e) => events.forEach((fn) => { try { fn(e); } catch { /* подписчик — не наша забота */ } });

export const get = () => state;
export const on = () => Boolean(state?.on);
// Ключи и дни — всегда (владелец 02.12.2026: «весь механизм должен быть виден сразу»): пока замки выключены — тестовый
// режим, ключи копятся и открывают; включение всё обнулит
export const keys = () => state?.keys || 0;
export const streak = () => state?.streak || 0;
/** Механизм известен (вошёл, сервер ответил) — показываем ключи. */
export const known = () => Boolean(state?.catalog?.length);
export const sections = () => state?.sections || {};
export const catalog = () => state?.catalog || [];
export const titleOf = (id) => catalog().find((l) => l.id === id)?.title || '';

/** Открыт ли замок ключом (или администратором, абонементом) — по записи, независимо от переключателя. */
export function unlocked(id) {
  if (!(id in (state?.open || {}))) return false;
  const until = state.open[id];
  return !until || Date.parse(until) > Date.now();
}

/* Анкеты под замками всегда, общий переключатель их не касается (владелец 16.12.2026). */
const ALWAYS = /^surveys\./;

/** Можно ли читать: замки выключены — всё, кроме ALWAYS; иначе — открытое. */
export function isOpen(id) {
  if (!on() && !ALWAYS.test(id)) return true;
  return unlocked(id);
}

/** Новое состояние с сервера: изменилось — записать (приложение перерисуется само), иначе — тихо. */
function set(next) {
  if (JSON.stringify(next) === JSON.stringify(state)) return;
  state = next;
  write(KEY, next);
}

export async function refresh() {
  try { set(await request('/api/gsl/locks')); } catch { /* без сети — последнее известное */ }
}

/** Открыть замок ключом. Ошибка — бросает (нет ключей, нет сети). */
export async function open(id) {
  set(await request('/api/gsl/locks/open', { body: { lock: id } }));
  emit({ kind: 'opened', id, title: titleOf(id) });
}

/** Задание дня отмечено сегодня — сказать серверу (один раз в день): 2 дня подряд → ключ. */
export async function reportToday() {
  const day = isoDate();
  if (!known() || read(DAY_KEY, null) === day) return;
  try {
    const before = keys();
    set(await request('/api/gsl/locks/day', { body: { date: day } }));
    writeQuiet(DAY_KEY, day);
    if (keys() > before) emit({ kind: 'key' });
  } catch { /* без сети — скажем при следующей отметке */ }
}

/* Задание дня — это запись в журнале (journal/journal.js, ключ entries): появилась запись, сделанная сегодня, — день
   квеста засчитан. Одна строка стыковки в main.js: locks.start(). */
export function start() {
  refresh();
  // Вернулись в окно — перечитать: администратор мог открыть или закрыть замки, выдать ключи (владелец 04.12.2026:
  // «нажал „Закрыть все" — всё открыто»; раньше замки читались только при запуске)
  globalThis.document?.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  globalThis.addEventListener?.('focus', () => refresh());
  subscribe((key) => {
    if (key !== 'entries') return;
    const today = isoDate();
    const list = read('entries', []);
    if (Array.isArray(list) && list.some((e) => e?.createdAt && isoDate(new Date(e.createdAt)) === today)) reportToday();
  });
}
