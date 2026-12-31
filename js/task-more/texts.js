import { getLang } from '../core/i18n.js';
import * as side from '../side/side.js';

/* Надписи блоков задания (js/task-more/). Сами тексты блоков — с сервера (поля задания more, life, notice, compl, why, b
   и second у недели). У мужской части — свои слова там, где женские сказаны ей. */
export const TM = {
  ru: {
    life: 'Как это бывает в жизни',
    notice: 'Заметь и скажи',
    compl: 'Комплименты ему — выбери и скажи, глядя в глаза',
    complMore: 'Ещё — в «Комплименты ему»',
    why: 'Зачем это нужно',
    often: 'По возможности повторяй как можно чаще.',
    second: 'Второе задание дня',
    how: 'Как делать', say: 'Что сказать', levels: ['Минимум', '100%', 'Максимум'],
    done: 'Получилось', doneOk: 'Получилось ✓', doneToast: 'Записано. Так держать!',
    open: 'Открыть задание полностью',
    detail: 'Хочу подробнее',
    variantB: 'вариант Б',
    today: 'Сегодня — {title}',
    from: 'из недели {week}',
    giftLead: 'Ты дошла до этого дня — и сегодня у тебя подарок: задание, которое может изменить жизнь.',
  },
  ua: {
    life: 'Як це буває в житті',
    notice: 'Поміть і скажи',
    compl: 'Компліменти йому — обери і скажи, дивлячись в очі',
    complMore: 'Ще — у «Компліменти йому»',
    why: 'Навіщо це потрібно',
    often: 'За можливості повторюй якомога частіше.',
    second: 'Друге завдання дня',
    how: 'Як робити', say: 'Що сказати', levels: ['Мінімум', '100%', 'Максимум'],
    done: 'Вийшло', doneOk: 'Вийшло ✓', doneToast: 'Записано. Так тримати!',
    open: 'Відкрити завдання повністю',
    detail: 'Хочу докладніше',
    variantB: 'варіант Б',
    today: 'Сьогодні — {title}',
    from: 'з тижня {week}',
    giftLead: 'Ти дійшла до цього дня — і сьогодні в тебе подарунок: завдання, яке може змінити життя.',
  },
  en: {
    life: 'How it happens in real life',
    notice: 'Notice it and say it',
    compl: 'Compliments for him — pick one and say it, looking into his eyes',
    complMore: 'More — in “Compliments for him”',
    why: 'Why it matters',
    often: 'Repeat it as often as you can.',
    second: 'Second task of the day',
    how: 'How to do it', say: 'What to say', levels: ['Minimum', '100%', 'Maximum'],
    done: 'Done', doneOk: 'Done ✓', doneToast: 'Noted. Keep it up!',
    open: 'Open the full task',
    detail: 'Tell me more',
    variantB: 'version B',
    today: 'Today — {title}',
    from: 'from week {week}',
    giftLead: 'You have made it to this day — and today you get a gift: a task that can change your life.',
  },
};

export const TM_MAN = {
  ru: {
    compl: 'Комплименты ей — выбери и скажи, глядя в глаза',
    complMore: 'Ещё — в «Комплименты ей»',
    why: 'Зачем она это делает',
    giftLead: 'Ты дошёл до этого дня — и сегодня у тебя подарок: задание, которое может изменить жизнь.',
  },
  ua: {
    compl: 'Компліменти їй — обери і скажи, дивлячись в очі',
    complMore: 'Ще — у «Компліменти їй»',
    why: 'Навіщо вона це робить',
    giftLead: 'Ти дійшов до цього дня — і сьогодні в тебе подарунок: завдання, яке може змінити життя.',
  },
  en: {
    compl: 'Compliments for her — pick one and say it, looking into her eyes',
    complMore: 'More — in “Compliments for her”',
    why: 'Why she does it',
    giftLead: 'You have made it to this day — and today you get a gift: a task that can change your life.',
  },
};

/** Надпись на языке приложения; vars — подстановки {name}. */
export function tm(key, vars = {}) {
  const lang = getLang();
  const man = side.get() === 'man' ? (TM_MAN[lang] || TM_MAN.ru)[key] : undefined;
  const pack = TM[lang] || TM.ru;
  const s = man ?? pack[key] ?? TM.ru[key] ?? key;
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}
