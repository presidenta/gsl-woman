import { read } from '../core/store.js';
import { isAdmin } from '../preview/preview.js';
import * as locks from '../locks/data.js';
import { FREE, ORDER } from './order.js';

/* ОТКРЫТА ЛИ АНКЕТА — одно правило для списка анкет (goals.js) и для самого экрана анкеты. Раньше замок стоял только в
   списке: по прямому адресу или с закладки закрытая анкета открывалась без ключа и после первого ответа оставалась
   открытой навсегда (27.12.2026). */

/** Уже начата — остаётся открытой, даже если замок закрыт. */
export function started(id) {
  return Boolean(read('checks', {})?.[id]);
}

/** Без замка вовсе: открытые всем, администратору — все; чего нет в списке анкет («Счёт доверия» в «Детях») — тоже. */
export const lockless = (id) => FREE.includes(id) || isAdmin() || !Object.values(ORDER).some((ids) => ids.includes(id));

export const allowed = (id) => lockless(id) || locks.isOpen(`surveys.${id}`) || started(id);

/** Экран анкеты: закрыта — вернуть к списку, где стоит её замок (true — экран не строить). Замки ещё не пришли с сервера
    (первые секунды на новом телефоне) — не решаем: придут, экран перерисуется и спросит снова. */
export function turnedAway(id) {
  if (!locks.known() || allowed(id)) return false;
  location.hash = '#/goals?open=surveys';
  return true;
}
