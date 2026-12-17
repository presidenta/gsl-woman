import { RU } from './content-ru.js';
import { UA } from './content-ua.js';
import { EN } from './content-en.js';

/* УСТРОЙСТВО ПРАКТИК (владелец 18.12.2026: «в основные задания квеста не писать — будет перебор; в другой раздел…
   мужчине — в раздел мужчины, женщине — в раздел женщины»). Слова — в content-{ru,ua,en}.js.
   type: days — N дней с отметками need (подписи — marks в словах); daily — отметка каждый день, без конца; count — счётчики «было»;
   questions — вопросы с ответами. «Вопросы мужу» отдельно не делаем: они уже есть в «Разговоре пары» и вопросе на
   вечер; особенное у Валяевой одно — «Детство мужа и его мама» (childhood). */

export const BASE = [
  { id: 'bows', side: 'woman', type: 'days', days: 40, need: ['morning', 'evening'] },
  { id: 'girl5', side: 'woman', type: 'questions' },
  { id: 'thanks', side: 'woman', type: 'daily', need: ['done'] },
  { id: 'pages', side: 'woman', type: 'daily', need: ['done'] },
  { id: 'hairoil', side: 'woman', type: 'daily', need: ['done'] },
  { id: 'candles', side: 'woman', type: 'count' },
  { id: 'childhood', side: 'woman', type: 'questions' },
  { id: 'son', side: 'man', type: 'count' },
  { id: 'twomen', side: 'man', type: 'count' },
  { id: 'daughter', side: 'man', type: 'count' },
];

const BY_LANG = { ru: RU, ua: UA, en: EN };
const words = (lang) => BY_LANG[lang] || RU;

/** Надписи карточек. */
export const uiOf = (lang) => words(lang).ui;

/** Практики части: устройство + слова на языке. */
export function practicesOf(side, lang) {
  const W = words(lang);
  const s = side === 'man' ? 'man' : 'woman';
  return BASE.filter((p) => p.side === s).map((p) => ({ ...p, ...W[p.id] }));
}
