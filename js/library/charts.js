import { get } from './library.js';
import { chartLang } from '../charts/lang.js';

/* РАСШИФРОВКИ КАРТ РОЖДЕНИЯ — один пакет на язык: { 'matrix/texts': …, 'matrix/places/tail': … }. Карта под закрытым
   замком приходит без текстов. */

/** Набор текстов карты на языке приложения; ещё не пришёл — undefined. */
export const chartText = (key) => get('charts', chartLang())?.[key];

const DIR = { pyth: 'pythagoras', matrix: 'matrix', hd: 'hd' };

/** Пришли ли тексты карты; id — как у замка: 'matrix' — личная, 'matrix-pair' — карта пары. */
export function chartReady(id) {
  const [chart, pair] = id.split('-');
  const need = ['texts', ...(pair ? ['pair'] : []), ...(chart === 'matrix' ? [pair ? 'pair-places/tail' : 'places/tail'] : [])];
  return need.every((part) => chartText(`${DIR[chart]}/${part}`));
}
