import { read, write } from '../core/store.js';
import { daysBetween } from '../core/dates.js';

/* ПРАКТИКИ «ЖЕНЩИНА⁺» / «МУЖЧИНА⁺» — что начато и отмечено. Ключ practices (синхронизируется видом practices):
   { [id]: { start: iso, days?: { [iso]: ['morning', 'evening'] | ['done'] }, counts?: { [counter]: [iso…] },
   answers?: { [n]: '…' } } }. Практика убрана — её записи нет. */

export const KEY = 'practices';
const KEEP_DAYS = 400;
const MAX_TEXT = 2000;

const all = () => {
  const v = read(KEY, {});
  return v && typeof v === 'object' ? v : {};
};
const one = (id) => {
  const v = all()[id];
  return v && typeof v === 'object' ? v : null;
};
const save = (id, value) => {
  const next = { ...all() };
  if (value) next[id] = value;
  else delete next[id];
  write(KEY, next);
};

export const isStarted = (id) => !!one(id)?.start;
export const startOf = (id) => one(id)?.start || null;
export const start = (id, iso) => save(id, { start: iso });
export const stop = (id) => save(id, null);

/** День практики: день начала — 1. */
export const dayNo = (id, iso) => (startOf(id) ? daysBetween(startOf(id), iso) + 1 : 0);

/** Отметки дня: ['morning', 'evening'] или ['done']. */
export const marksOf = (id, iso) => (Array.isArray(one(id)?.days?.[iso]) ? one(id).days[iso] : []);

export function toggleMark(id, iso, mark) {
  const p = one(id);
  if (!p) return;
  const days = { ...(p.days || {}) };
  const now = marksOf(id, iso);
  const next = now.includes(mark) ? now.filter((m) => m !== mark) : [...now, mark];
  if (next.length) days[iso] = next;
  else delete days[iso];
  const keys = Object.keys(days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete days[k];
  save(id, { ...p, days });
}

/** Сколько дней отмечено полностью: у каждого дня есть все отметки из need. */
export const fullDays = (id, need) => Object.values(one(id)?.days || {}).filter((m) => Array.isArray(m) && need.every((x) => m.includes(x))).length;

/** Счётчики: «было» по датам (ужин при свечах, приключение, цветы, кино). */
export const countOf = (id, counter) => (Array.isArray(one(id)?.counts?.[counter]) ? one(id).counts[counter].length : 0);
export const lastOf = (id, counter) => (one(id)?.counts?.[counter] || []).slice(-1)[0] || null;

export function addCount(id, counter, iso) {
  const p = one(id);
  if (!p) return;
  const list = [...(p.counts?.[counter] || []), iso].slice(-200);
  save(id, { ...p, counts: { ...(p.counts || {}), [counter]: list } });
}

export function undoCount(id, counter) {
  const p = one(id);
  if (!p) return;
  save(id, { ...p, counts: { ...(p.counts || {}), [counter]: (p.counts?.[counter] || []).slice(0, -1) } });
}

/** Ответы на вопросы практики — по номеру вопроса. */
export const answerOf = (id, n) => (typeof one(id)?.answers?.[n] === 'string' ? one(id).answers[n] : '');

export function setAnswer(id, n, text) {
  const p = one(id);
  if (!p) return;
  const answers = { ...(p.answers || {}) };
  const value = String(text || '').trim().slice(0, MAX_TEXT);
  if (value) answers[n] = value;
  else delete answers[n];
  save(id, { ...p, answers });
}
