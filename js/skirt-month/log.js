import { read, write } from '../core/store.js';

/* МЕСЯЦ «ЮБКА И ПЛАТЬЕ» ПО ДНЯМ: ключ skirtlog — { [iso]: { wore?: true, note?: '…' } }: была ли сегодня в юбке
   или платье (+1 балл, score/) и что ответила на вопросы дня. Синхронизируется видом skirtlog (sync/sync.js). */

export const KEY = 'skirtlog';
const KEEP = 400;
const NOTE_MAX = 2000;

const log = () => {
  const value = read(KEY, {});
  return value && typeof value === 'object' ? value : {};
};

const dayOf = (iso) => {
  const v = log()[iso];
  return v && typeof v === 'object' ? v : {};
};

export const wore = (iso) => dayOf(iso).wore === true;
export const noteOf = (iso) => (typeof dayOf(iso).note === 'string' ? dayOf(iso).note : '');

function put(iso, patch) {
  const next = { ...log() };
  const day = { ...dayOf(iso), ...patch };
  if (!day.wore) delete day.wore;
  if (!day.note) delete day.note;
  if (Object.keys(day).length) next[iso] = day;
  else delete next[iso];
  const keys = Object.keys(next).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) delete next[k];
  write(KEY, next);
}

export const setWore = (iso, on) => put(iso, { wore: !!on });
export const setNote = (iso, text) => put(iso, { note: String(text || '').trim().slice(0, NOTE_MAX) });

/** Сколько дней месяца уже в юбке: isos — даты месяца до сегодняшней включительно. */
export const woreCount = (isos) => isos.filter(wore).length;
