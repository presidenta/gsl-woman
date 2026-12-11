/* Надписи порядка анкет (README.md) — ru / ua / en. Без «не». */
import { getLang } from '../core/i18n.js';

const PACKS = {
  ru: {
    next: 'Следующая анкета — «{title}» — откроется, когда пройдёшь неделю квеста: {need} дня из 7 с заданием дня. На этой неделе: {now} из {need}.',
    more: 'Всего впереди ещё {n}: по одной за каждую пройденную неделю — так легче идти шаг за шагом.',
  },
  ua: {
    next: 'Наступна анкета — «{title}» — відкриється, коли пройдеш тиждень квесту: {need} дні з 7 із завданням дня. Цього тижня: {now} з {need}.',
    more: 'Попереду ще {n}: по одній за кожен пройдений тиждень — так легше йти крок за кроком.',
  },
  en: {
    next: 'The next questionnaire — “{title}” — opens when you complete a week of the quest: {need} days out of 7 with the task of the day. This week: {now} of {need}.',
    more: '{n} more ahead: one for each week you complete — it is easier to go step by step.',
  },
};

export function ot(key, vars = {}) {
  const l = getLang();
  const pack = PACKS[l === 'uk' ? 'ua' : l] || PACKS.ru;
  return (pack[key] ?? PACKS.ru[key]).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

export { PACKS };
