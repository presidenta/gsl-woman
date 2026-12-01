import { getLang } from '../core/i18n.js';
import * as side from '../side/side.js';

/* Надписи карточки «Уличное упражнение недели»; сами упражнения — с сервера (поле street недели). */
export const ST = {
  ru: {
    title: 'Уличное упражнение недели',
    lead: 'Одно на неделю — сегодня, в четвёртый день. Это эмоционально и весело: выходи к людям, пробуй и замечай, как отвечают мужчины.',
    how: 'Как сделать', quote: 'Слова автора', say: 'Что сказать', levels: ['Минимум', '100%', 'Максимум'],
    done: 'Получилось', doneOk: 'Получилось ✓', doneToast: 'Записано. Ты смелая!',
  },
  ua: {
    title: 'Вулична вправа тижня',
    lead: 'Одна на тиждень — сьогодні, у четвертий день. Це емоційно й весело: виходь до людей, пробуй і помічай, як відповідають чоловіки.',
    how: 'Як зробити', quote: 'Слова автора', say: 'Що сказати', levels: ['Мінімум', '100%', 'Максимум'],
    done: 'Вийшло', doneOk: 'Вийшло ✓', doneToast: 'Записано. Ти смілива!',
  },
  en: {
    title: 'Street exercise of the week',
    lead: 'One a week — today, on day four. It is emotional and fun: go out to people, try it and notice how men respond. English version in development — for now in Russian.',
    how: 'How to do it', quote: 'The author’s words', say: 'What to say', levels: ['Minimum', '100%', 'Maximum'],
    done: 'Done', doneOk: 'Done ✓', doneToast: 'Noted. You are brave!',
  },
};

// Мужская часть (с 276: упражнения Богачёва) — свои слова там, где женские сказаны ей
export const ST_MAN = {
  ru: { lead: 'Одно на неделю — сегодня, в четвёртый день. Это эмоционально и весело: выходи к людям, пробуй и замечай, как отвечают женщины.', doneToast: 'Записано. Ты смелый!' },
  ua: { lead: 'Одна на тиждень — сьогодні, у четвертий день. Це емоційно й весело: виходь до людей, пробуй і помічай, як відповідають жінки.', doneToast: 'Записано. Ти сміливий!' },
  en: { lead: 'One a week — today, on day four. It is emotional and fun: go out to people, try it and notice how women respond. English version in development — for now in Russian.', doneToast: 'Noted. You are brave!' },
};

/** Надпись на языке приложения (у мужской части — свои слова, где они есть). */
export function st(key) {
  const lang = getLang();
  const man = side.get() === 'man' ? (ST_MAN[lang] || ST_MAN.ru)[key] : undefined;
  const pack = ST[lang] || ST.ru;
  return man ?? pack[key] ?? ST.ru[key] ?? key;
}
