/* ТЕКСТЫ МЕСТ МАТРИЦЫ ДЛЯ ПАРЫ (владелец 24.12.2026: «в расшифровке пары не люди рождённые, а пары с энергией…»).
   Те же места и числа, что у человека (../places/), текст тот же — где речь о человеке, там о паре. Своя папка:
   правка расшифровки человека пару не трогает, и наоборот. Подробно — README.md рядом. */
import { pick } from '../../lang.js';
import tailRu from './tail/ru.js';
import tailUa from './tail/ua.js';
import tailEn from './tail/en.js';
import workRu from './work/ru.js';
import workUa from './work/ua.js';
import workEn from './work/en.js';
import centerRu from './center/ru.js';
import centerUa from './center/ua.js';
import centerEn from './center/en.js';
import codesRu from './codes/ru.js';
import codesUa from './codes/ua.js';
import codesEn from './codes/en.js';
import minusRu from './minus/ru.js';
import minusUa from './minus/ua.js';
import minusEn from './minus/en.js';
import purposeRu from './purpose/ru.js';
import purposeUa from './purpose/ua.js';
import purposeEn from './purpose/en.js';
import topRu from './top/ru.js';
import topUa from './top/ua.js';
import topEn from './top/en.js';
import moneyRu from './money/ru.js';
import moneyUa from './money/ua.js';
import moneyEn from './money/en.js';
import loveRu from './love/ru.js';
import loveUa from './love/ua.js';
import loveEn from './love/en.js';

export const PAIR_PLACES = {
  tail: { ru: tailRu, ua: tailUa, en: tailEn },
  work: { ru: workRu, ua: workUa, en: workEn },
  center: { ru: centerRu, ua: centerUa, en: centerEn },
  minus: { ru: minusRu, ua: minusUa, en: minusEn },
  purpose: { ru: purposeRu, ua: purposeUa, en: purposeEn },
  top: { ru: topRu, ua: topUa, en: topEn },
  money: { ru: moneyRu, ua: moneyUa, en: moneyEn },
  codes: { ru: codesRu, ua: codesUa, en: codesEn },
};
export const PAIR_LOVE = { ru: loveRu, ua: loveUa, en: loveEn };
/** Текст места для пары на языке приложения — то же устройство, что PL(): PPL('tail').text[n]. */
export const PPL = (place) => pick(PAIR_PLACES[place]);
/** Строка «Любовь и семья» для пары: PLOVE()[n]. */
export const PLOVE = () => pick(PAIR_LOVE);
