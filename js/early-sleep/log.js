import { read, write } from '../core/store.js';
import { addDays } from '../core/dates.js';

/* ОТМЕТКИ «ЛЕГЛА ВОВРЕМЯ» по дням (ключ sleeplog, синхронизируется видом sleeplog — sync/sync.js) и планки отбоя.
   Хранятся последние 400 дат, как у стакана воды. */

export const KEY = 'sleeplog';
const KEEP = 400;

/** Планки отбоя: от часа ночи до 21:00, шаг полчаса («Сдвигайте отбой и подъем на полчаса»). */
export const PLANKS = ['21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00', '00:30', '01:00'];
export const AIM = PLANKS[0];
/** Сколько дней подряд держать планку, прежде чем сдвигать («добивайтесь устойчивого результата»). */
export const STEADY_DAYS = 7;

const log = () => {
  const value = read(KEY, {});
  return value && typeof value === 'object' ? value : {};
};

export const isDone = (iso) => log()[iso] === true;

export function setDone(iso, on) {
  const next = { ...log() };
  if (on) next[iso] = true;
  else delete next[iso];
  const keys = Object.keys(next).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) delete next[k];
  write(KEY, next);
}

/** Сколько вечеров подряд, считая с iso назад, отмечено. */
export function streak(iso) {
  let n = 0;
  while (isDone(addDays(iso, -n))) n += 1;
  return n;
}

/** Планка на полчаса раньше; у 21:00 — null (цель). */
export function earlier(plank) {
  const i = PLANKS.indexOf(plank);
  return i > 0 ? PLANKS[i - 1] : null;
}
