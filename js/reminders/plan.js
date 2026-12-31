import { SLOTS } from '../config.js';
import { isoDate, addDays, programDay, atTime } from '../core/dates.js';
import { t, list, getLang } from '../core/i18n.js';
import { dayPlan } from '../program/index.js';
import { ideaFor, groupIdeas } from '../love/love.js';
import { skirtNotice } from '../skirt-month/notice.js';
import { noticeLine as inspireLine } from '../inspire/inspire.js';

/* РАСПИСАНИЕ НАПОМИНАНИЙ — что и когда сказать. Только считает, ничего не отправляет.

   Три сообщения в день (владелец, 04.11.2026): утро — задание, обед — комплимент и «как успехи»,
   вечер — «что ты сделала». Записала днём — обед и вечер не спрашивают «как успехи», а хвалят и
   предлагают добавить ещё.

   Каждое напоминание — { key, at, title, body, target }: ровно та форма, в которой «Квант» шлёт своё
   расписание пушей на сервер (server/src/push.js, таблица push_plan). Когда напоминания пойдут с
   сервера, это же расписание уйдёт туда без переделки. */

/* Красная метка в заголовке системного уведомления (владелец 25.11.2026: «чтобы выделялись красным, бросались в
   глаза»). Цвет уведомления на iPhone и в браузере задаёт телефон — приложению доступен только сам текст; метка и
   делает напоминание заметным в общей ленте. На Android в APK ещё и красный оттенок самого уведомления (plugin). */
export const MARK = '🔴';
export const noticeTitle = (title) => (title.startsWith(MARK) ? title : `${MARK} ${title}`);

/** Комплимент дня: один и тот же весь день, а назавтра — другой. */
export function complimentFor(day) {
  const pool = list('compliments');
  if (!pool.length) return '';
  return pool[(day * 7 + 3) % pool.length];
}

function morning(plan, s) {
  const named = s.name ? t('notice.morning.titleNamed', { name: s.name }) : t('notice.morning.title');
  let body;
  if (plan.kind === 'call') body = t(plan.review ? 'notice.morning.callReview' : 'notice.morning.call');
  // День повторов (4-й и 5-й, program/repeats.js): назвать навыки, к которым сегодня возвращаемся (владелец, 23.12.2026)
  else if (plan.kind === 'flow' && plan.repeats?.length) {
    body = t('notice.morning.repeat', { list: plan.repeats.map((r) => `«${r.task.title}»`).join(', ') });
  } else if (plan.kind === 'flow') body = t('notice.morning.flow');
  else if (plan.kind === 'rest') body = t('notice.morning.rest');
  else body = s.showTaskInNotice ? `«${plan.task.title}» — ${plan.task.text}` : t('notice.morning.task');
  // Язык любви выбран — каждое утро одно дело на его языке (владелец, 12.11.2026)
  const idea = ideaFor('him', plan.day, getLang());
  if (idea) body += `\n${t('love.notice', { idea: idea.text })}`;
  // И по строке на каждого ребёнка и каждого из родных с выбранным языком — по имени (владелец, 13.11.2026)
  for (const [group, label] of [['children', 'love.childN'], ['family', 'love.familyN']]) {
    for (const k of groupIdeas(group, plan.day, getLang())) {
      body += `\n${t('love.noticeChild', { name: k.person.name || t(label, { n: k.index + 1 }), idea: k.text })}`;
    }
  }
  // Месяц «Юбка и платье» (skirt-month/): утром — напомнить, в свободные дни и выходные — позвать ответить
  const skirt = skirtNotice(plan, getLang());
  if (skirt) body += `\n${skirt}`;
  // «Вдохновение дня» (js/inspire/) — только в своё утро и только этой строкой: отдельных уведомлений нет
  // (владелец 23.12.2026: «мы не должны спамить телефон»)
  if (plan.inspire) body += `\n${inspireLine(plan.inspire)}`;
  return { title: named, body };
}

function noon(plan, s, recorded) {
  const title = complimentFor(plan.day);
  if (recorded) return { title, body: t('notice.noon.recorded') };
  if (plan.kind === 'call') return { title, body: t('notice.noon.call') };
  if (s.showTaskInNotice && plan.kind === 'task') return { title, body: t('notice.noon.task', { task: plan.task.title }) };
  return { title, body: t('notice.noon.body') };
}

function evening(plan, recorded) {
  if (recorded) return { title: t('notice.evening.doneTitle'), body: t('notice.evening.doneBody') };
  if (plan.kind === 'call') return { title: t('notice.evening.callTitle'), body: t('notice.evening.callBody') };
  return { title: t('notice.evening.title'), body: t('notice.evening.body') };
}

/**
 * Напоминания на несколько дней вперёд.
 * since — включать только те, чей час позже этого момента (для пушей — сейчас, для показа на открытом
 * приложении — чуть раньше, чтобы не потерять то, что пришлось на минуту, пока экран был выключен).
 */
export function buildPlan({ settings, entries, now = new Date(), since = now, days = 3 }) {
  if (!settings || !settings.startDate) return [];
  const items = [];
  const today = isoDate(since);
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const day = programDay(settings.startDate, date);
    const plan = dayPlan(day, getLang());
    if (!plan) continue;
    const recorded = entries.some((e) => e.day === day);
    for (const slot of SLOTS) {
      const at = atTime(date, settings.times[slot]);
      if (at <= since) continue;
      let msg;
      if (slot === 'morning') msg = morning(plan, settings);
      else if (slot === 'noon') msg = noon(plan, settings, recorded);
      else msg = evening(plan, recorded);
      items.push({ key: `gsl-woman:${day}:${slot}`, at: at.toISOString(), title: msg.title, body: msg.body, target: '#/today' });
    }
  }
  return items;
}
