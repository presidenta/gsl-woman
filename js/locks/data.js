import { request, current } from '../account/session.js';
import { read, write, writeQuiet, remove, subscribe } from '../core/store.js';
import { isoDate } from '../core/dates.js';
import { anketaLang } from '../anketa/texts.js';
import * as sync from '../sync/sync.js';

/* ДАННЫЕ КЛЮЧЕЙ И ЗАМКОВ (README.md). Сервер — planner gsl/locks/ (/api/gsl/locks…). Состояние: { on, keys,
   open: { замок: до когда | null }, sections, catalog }. Пока замки выключены (on: false) — всё открыто, ключей нет.
   Кэш — на телефоне: без сети показывается последнее известное. */

const KEY = 'locks';
const DAY_KEY = 'locks-day'; // последний день квеста, о котором уже сказали серверу

let state = read(KEY, null);
let person = current()?.userId || null; // чьё это состояние
const events = new Set();
/** Подписка на события ключей: fn({ kind: 'key' | 'opened', id?, title? }). Новости (js/news/) пишут их в ленту. */
export const onEvent = (fn) => { events.add(fn); return () => events.delete(fn); };
const emit = (e) => events.forEach((fn) => { try { fn(e); } catch { /* подписчик — не наша забота */ } });

export const get = () => state;
export const on = () => Boolean(state?.on);
// Ключи и дни — всегда (владелец 02.12.2026: «весь механизм должен быть виден сразу»): пока замки выключены — тестовый
// режим, ключи копятся и открывают; включение всё обнулит
export const keys = () => state?.keys || 0;
/** Механизм известен (вошёл, сервер ответил) — показываем ключи. */
export const known = () => Boolean(state?.catalog?.length);
export const sections = () => state?.sections || {};
export const catalog = () => state?.catalog || [];
/** Название замка на языке приложения; перевода нет — по-русски (сервер: gsl/locks/titles.js, 01.01.2027). */
export const nameOf = (l) => l?.[anketaLang()] || l?.title || '';
export const titleOf = (id) => nameOf(catalog().find((l) => l.id === id));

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
function set(answer) {
  // Список не изменился — сервер его не прислал: остаётся тот, что на телефоне
  const next = answer?.catalog ? answer : { ...answer, sections: sections(), catalog: catalog() };
  if (JSON.stringify(next) === JSON.stringify(state)) return;
  state = next;
  write(KEY, next);
}

/* Список замков — 40 КБ и меняется только с содержанием: говорим серверу, какой уже есть (27.12.2026) */
const ask = (path, options) => request(`/api/gsl/locks${path}${state?.list && known() ? `?have=${state.list}` : ''}`, options);

export async function refresh() {
  if (!current()) return; // ещё не вошли — спрашивать не о ком
  try { set(await ask('')); } catch { return; /* без сети — последнее известное */ }
  reportIfMarked();
}

/** Открыть замок ключом. Ошибка — бросает (нет ключей, нет сети). */
export async function open(id) {
  set(await ask('/open', { body: { lock: id } }));
  emit({ kind: 'opened', id, title: titleOf(id) });
}

/* ДНИ, О КОТОРЫХ СЕРВЕР ЕЩЁ НЕ ЗНАЕТ: отмечено задание (запись, сделанная в тот день), а сказать не вышло — сети не было.
   Раньше говорили только о сегодняшнем: отметила без связи, связь вернулась завтра — ключ за день пропадал (28.12.2026). */
const BACK_DAYS = 7; // дальше сервер не примет (planner gsl/locks/routes.js → dayProved)

export function daysToReport(entries, last, now = new Date()) {
  const today = isoDate(now);
  const from = isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - BACK_DAYS));
  const days = new Set();
  for (const e of Array.isArray(entries) ? entries : []) if (e?.createdAt) days.add(isoDate(new Date(e.createdAt)));
  return [...days].filter((d) => d >= from && d <= today && !(last && d <= last)).sort();
}

let reporting = null;
/** Сказать серверу обо всех отмеченных днях, по порядку. Ключ — за каждый рабочий день, 1–5 в неделе. */
export function reportDays() {
  if (!reporting) reporting = report().finally(() => { reporting = null; });
  return reporting;
}

async function report() {
  if (!known()) return;
  const today = isoDate();
  const days = daysToReport(read('entries', []), read(DAY_KEY, null));
  // Прошлый день сервер засчитает, только когда его запись уже в кабинете: сначала — обмен
  if (days.some((d) => d < today)) {
    await sync.now().catch(() => {});
    if (sync.status().status === 'offline') return; // связи нет — в следующий раз
  }
  for (const day of days) {
    try {
      const before = keys();
      set(await ask('/day', { body: { date: day } }));
      writeQuiet(DAY_KEY, day);
      if (keys() > before) emit({ kind: 'key' });
    } catch (err) {
      // Прошлый день не принят — дальше, к сегодняшнему; без сети — скажем, как только сервер ответит (refresh)
      if (err?.code !== 'bad_date' || day === today) return;
      writeQuiet(DAY_KEY, day);
    }
  }
}

/* Отмечено, а сервер ещё не знает — сказать, как только он ответил. */
function reportIfMarked() {
  if (daysToReport(read('entries', []), read(DAY_KEY, null)).length) reportDays();
}

/* Задание дня — это запись в журнале (journal/journal.js, ключ entries): появилась запись — день, когда она сделана,
   засчитан. Одна строка стыковки в main.js: locks.start(). */
export function start() {
  refresh();
  // Вернулись в окно — перечитать: администратор мог открыть или закрыть замки, выдать ключи (владелец 04.12.2026:
  // «нажал „Закрыть все" — всё открыто»; раньше замки читались только при запуске)
  globalThis.document?.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  globalThis.addEventListener?.('focus', () => refresh());
  globalThis.addEventListener?.('online', () => refresh());
  subscribe((key) => {
    // Вошли в кабинет — спросить про замки сразу. Раньше ждали возвращения в окно: до него ключей не было видно, и первый
    // день квеста в счёт не шёл (27.12.2026). Вошёл другой человек — ключи прежнего убрать
    if (key === 'account') {
      const id = current()?.userId || null;
      if (!id || id === person) return;
      if (person) { state = null; remove(KEY); }
      person = id;
      refresh();
      return;
    }
    if (key !== 'entries') return;
    reportIfMarked();
  });
}
