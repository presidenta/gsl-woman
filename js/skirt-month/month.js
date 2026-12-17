import { WEEK_DAYS, MONTH_WEEKS } from '../config.js';
import { weekOf, dayInWeek, monthOf } from '../core/dates.js';

/* КОГДА ИДЁТ МЕСЯЦ «ЮБКА И ПЛАТЬЕ» (владелец 11.12.2026: «месяц квеста; раз в 3 месяца повторять»; 18.12.2026 —
   первым идёт 2-й месяц: в 1-м человек только входит в квест). Месяцы программы 2, 5, 8, … — поверх обычных
   заданий. Вопросы и история — в свободные дни (дни практики) и в выходные (6-й и 7-й день недели). */

export const FIRST_MONTH = 2;
export const EVERY = 3;
export const MONTH_DAYS = WEEK_DAYS * MONTH_WEEKS;

/** Месяц программы дня day (с 1). */
export const monthOfDay = (day) => monthOf(weekOf(day));

/** Идёт ли в этот день месяц «Юбка и платье». */
export const isSkirtMonth = (day) => day >= 1 && monthOfDay(day) >= FIRST_MONTH && (monthOfDay(day) - FIRST_MONTH) % EVERY === 0;

/** День месяца: 1 … 28. */
export const dayOfMonth = (day) => ((day - 1) % MONTH_DAYS) + 1;

/** Неделя месяца: 1 … 4. */
export const weekOfMonth = (day) => Math.ceil(dayOfMonth(day) / WEEK_DAYS);

/** День вопросов: свободный (практика) или выходной. plan — из program/index.js → dayPlan. */
export const isAskDay = (plan) => !!plan && (plan.kind === 'flow' || plan.dayInWeek >= 6);

/** Какая история сегодня: по две в неделю — дни 1–5 первая, выходные — вторая; за месяц все восемь. */
export const storyIndex = (day) => (weekOfMonth(day) - 1) * 2 + (dayInWeek(day) >= 6 ? 1 : 0);
