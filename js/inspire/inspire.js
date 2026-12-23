import { read, write } from '../core/store.js';
import { shown } from '../task-more/blocks.js';
import { ins } from './texts.js';

/* «ВДОХНОВЕНИЕ ДНЯ» (владелец 23.12.2026: «напоминания — даже не каждый день; добавь в первое напоминание утром, и всё;
   мы не должны спамить телефон; в самом дне — кнопка красненькая, которая, пока не прочитана, там есть»).

   С сервера у недели — inspire: [{ day, text, only? }]: day — день недели (1–7), text — строка или абзацы, only — кому
   видно (как у добавок к заданию, js/task-more/blocks.js → shown). Дней с вдохновением — несколько в неделю, не каждый.
   Прочитанное — номера дней программы под ключом inspire-seen (последние SEEN_MAX). */

export const KEY = 'inspire-seen';
const SEEN_MAX = 60;

const paras = (text) => (Array.isArray(text) ? text : text ? [text] : []);

/** Вдохновения недели, видные этому профилю. */
export const forProfile = (list, profile) => (Array.isArray(list) ? list : []).filter((x) => x?.day && shown(x, profile));

/** Вдохновение этого дня недели или null. */
export function ofDay(list, n) {
  const item = (list || []).find((x) => x.day === n);
  return item && paras(item.text).length ? { text: paras(item.text) } : null;
}

const seenList = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);

/** Прочитано ли вдохновение дня программы day. */
export const isSeen = (day) => seenList().includes(day);

/** Отметить прочитанным: кнопка перестаёт быть красной. */
export function markSeen(day) {
  const list = seenList();
  if (list.includes(day)) return;
  write(KEY, [...list, day].slice(-SEEN_MAX));
}

/** Строка в утреннее напоминание (js/reminders/plan.js): отдельного уведомления у вдохновения нет. */
export const noticeLine = (item) => (item ? ins('notice', { text: item.text.join(' ') }) : '');
