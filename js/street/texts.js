import { getLang } from '../core/i18n.js';

/* Надписи карточки «Уличное упражнение недели»; сами упражнения — с сервера (поле street недели). */
export const ST = {
  ru: {
    title: 'Уличное упражнение недели',
    lead: 'Одно на неделю — в любой из дней практики. Это эмоционально и весело: выходи к людям, пробуй и замечай, как отвечают мужчины.',
    how: 'Как сделать', quote: 'Слова автора', say: 'Что сказать', levels: ['Минимум', '100%', 'Максимум'],
    done: 'Получилось', doneOk: 'Получилось ✓', doneToast: 'Записано. Ты смелая!',
  },
  ua: {
    title: 'Вулична вправа тижня',
    lead: 'Одна на тиждень — у будь-який із днів практики. Це емоційно й весело: виходь до людей, пробуй і помічай, як відповідають чоловіки.',
    how: 'Як зробити', quote: 'Слова автора', say: 'Що сказати', levels: ['Мінімум', '100%', 'Максимум'],
    done: 'Вийшло', doneOk: 'Вийшло ✓', doneToast: 'Записано. Ти смілива!',
  },
  en: {
    title: 'Street exercise of the week',
    lead: 'One a week — on either practice day. It is emotional and fun: go out to people, try it and notice how men respond. English version in development — for now in Russian.',
    how: 'How to do it', quote: 'The author’s words', say: 'What to say', levels: ['Minimum', '100%', 'Maximum'],
    done: 'Done', doneOk: 'Done ✓', doneToast: 'Noted. You are brave!',
  },
};

/** Надпись на языке приложения. */
export function st(key) {
  const pack = ST[getLang()] || ST.ru;
  return pack[key] ?? ST.ru[key] ?? key;
}
