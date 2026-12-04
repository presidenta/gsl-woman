/* Квадрат Пифагора пары — тексты на языке приложения (ru / ua / en — одинаковые ключи, tests/charts-texts.test.js) и
   статусы линий и ресурса. Своя папка: правка пары не задевает личную расшифровку (../texts/). */
import ru from './ru.js';
import ua from './ua.js';
import en from './en.js';
import { pick } from '../../lang.js';
import { level } from '../calc.js';

export const SETS = { ru, ua, en };
export const PP = () => pick(SETS);

/** Линия у двоих: high — сильна у обоих (5+), low — слабая у обоих (0–2), split — у одного 5+, у другого 0–2, even — прочее. */
export function lineStatus(a, b) {
  const hi = (n) => n >= 5;
  const lo = (n) => n <= 2;
  if (hi(a) && hi(b)) return 'high';
  if (lo(a) && lo(b)) return 'low';
  if ((hi(a) && lo(b)) || (lo(a) && hi(b))) return 'split';
  return 'even';
}

/** Ресурс пары по цифре — по среднему на одного, теми же порогами, что у одного человека (calc.js → level). */
export const resourceDigit = (d, sum) => level(d, Math.round(sum / 2));

/** Ресурс пары по линии — по среднему на одного: 0–2 мало, 3–4 хватает, 5+ с запасом. */
export function resourceLine(sum) {
  const avg = sum / 2;
  return avg <= 2 ? 'low' : avg < 5 ? 'mid' : 'high';
}
