import * as side from '../side/side.js';
import { textsOf } from './texts.js';
import { isSkirtMonth, isAskDay } from './month.js';

/* Без DOM: это читают и экран (card.js), и расписание напоминаний (reminders/plan.js). */

/** Идёт ли месяц у этого человека: месяц квеста и женская часть. */
export const showsOn = (plan) => !!plan && side.get() !== 'man' && isSkirtMonth(plan.day);

/** Строка утреннего напоминания: в дни вопросов — позвать ответить, в остальные — напомнить. */
export function skirtNotice(plan, lang) {
  if (!showsOn(plan)) return '';
  const T = textsOf(lang);
  return isAskDay(plan) ? T.noticeAsk : T.notice;
}
