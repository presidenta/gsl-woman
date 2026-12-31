import { read, writeQuiet } from './store.js';

/* ЧАСЫ, ПО КОТОРЫМ СРАВНИВАЮТСЯ ПРАВКИ (27.12.2026). «Кто правил позже» решается по времени правки, а часы у телефонов
   расходятся: спешат — чужие правки молча пропадают, отстают — пропадают свои, а в чате сообщения встают не по порядку
   и не считаются новыми. Поэтому сервер в ответе на обмен говорит своё время (now), а здесь лежит разница с ним.
   День программы, «сегодня», напоминания — по-прежнему по часам телефона: это время человека. */

const KEY = 'clock';
const SMALL_MS = 1500; // меньше — это дорога ответа, а не часы

let offset = Number(read(KEY, 0)) || 0;

/** Сервер сказал своё время (поле now ответа на обмен). */
export function tell(serverNow) {
  const at = Date.parse(serverNow || '');
  if (!Number.isFinite(at)) return;
  const next = at - Date.now();
  if (Math.abs(next - offset) < SMALL_MS) return;
  offset = Math.abs(next) < SMALL_MS ? 0 : next;
  writeQuiet(KEY, offset);
}

/** Время правки — строкой, по часам сервера. */
export const stamp = () => new Date(Date.now() + offset).toISOString();
