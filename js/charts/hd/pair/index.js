/* Human Design пары — тексты на языке приложения (ru / ua / en — одинаковые ключи, tests/charts-texts.test.js).
   Своя папка: правка пары не задевает личную расшифровку (../texts/). */
import ru from './ru.js';
import ua from './ua.js';
import en from './en.js';
import { pick } from '../../lang.js';

export const SETS = { ru, ua, en };
export const HP = () => pick(SETS);
