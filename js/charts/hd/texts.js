/* Тексты Human Design на языке приложения — с сервера (js/library/): личная карта и карта пары. */
import { chartText } from '../../library/charts.js';

export const TX = () => chartText('hd/texts');
export const HP = () => chartText('hd/pair');
/** Полное имя креста: «Правый угловой крест Сфинкса» / «Right Angle Cross of the Sphinx»; null — нет ключа. */
export function crossName(T, key, angle) {
  const name = key && T.crossNames[angle]?.[key];
  return name ? `${T.crossPrefix[angle]} ${name}` : null;
}
