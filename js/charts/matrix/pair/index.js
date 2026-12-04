/* Матрица пары — рамка «для пары» у каждого места (ru / ua / en — одинаковые ключи, tests/charts-texts.test.js).
   Своя папка: тексты чисел — в ../places/, их правка пару не ломает. */
import ru from './ru.js';
import ua from './ua.js';
import en from './en.js';
import { pick } from '../../lang.js';

export const SETS = { ru, ua, en };
export const MP = () => pick(SETS);
