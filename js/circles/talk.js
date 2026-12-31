import { h, svg } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { read, write } from '../core/store.js';
import { icons } from '../ui/icons.js';
import * as circles from './circles.js';
import { foldCard } from '../ui/fold.js';
import { photoOf } from '../photos/photos.js';
import { weekendQuestions, textsOf as wt } from '../weekend-talk/questions.js';
import * as side from '../side/side.js';

/* «РАЗГОВОР ПАРЫ» — седьмой день недели (владелец 13.11.2026: «день обсуждений, итогов и разговоров»; ТЗ раздел 7).
   С 255 (владелец 29.11.2026) — четыре вопроса выходного (js/weekend-talk/): как мы · один вопрос темы недели (plan.talk,
   сервер gsl/talks/) · мой шаг · дело; вместо шести «Итогов недели» и трёх вопросов темы. «Мы поговорили»: в паре — отметка в
   контуре (talk, id «неделя.участник»), видна обоим; без пары — на этом телефоне (talks-local). */

const LOCAL = 'talks-local';

function state(week) {
  const p = circles.pair();
  if (p && circles.isComplete(p)) {
    const marks = circles.items(p.id, 'talk').filter((x) => x.data?.week === week);
    return { pair: p, mine: marks.some((x) => x.author === p.me), both: new Set(marks.map((x) => x.author)).size >= 2 };
  }
  return { pair: null, mine: !!(read(LOCAL, {}) || {})[week], both: false };
}

function mark(week) {
  const p = circles.pair();
  if (p && circles.isComplete(p)) {
    const id = `${circles.compact(week)}.${circles.short(p.me)}`;
    if (circles.item(p.id, 'talk', id)) circles.drop(p.id, 'talk', id);
    else circles.put(p.id, 'talk', id, { week, done: true });
    return;
  }
  const s = { ...(read(LOCAL, {}) || {}) };
  if (s[week]) delete s[week];
  else s[week] = true;
  write(LOCAL, s);
}

/** Отметка «Мы поговорили» на этой неделе — для баллов дня (score/). */
export function talkDone(ctx, plan) {
  return plan.dayInWeek === 7 && !!plan.talk && state(circles.weekOf(ctx.todayIso)).mine;
}

/** Карточка на «Сегодня» в седьмой день. */
export function talkCard(ctx, plan) {
  if (plan.dayInWeek !== 7 || !plan.talk) return null;
  const week = circles.weekOf(ctx.todayIso);
  const s = state(week);
  const note = s.both ? t('us.talk.both') : s.mine ? (s.pair ? t('us.talk.mine') : t('us.talk.solo')) : '';
  // Сворачивается стрелкой (владелец 14.11.2026); свёрнута — тема недели, поговорили — золотая галочка
  return foldCard({
    id: 'talk',
    cls: 'talk has-photo',
    icon: icons.hearts,
    title: t('us.talk.title'),
    lead: plan.talk.title,
    points: s.mine ? 1 : 0,
    body: [
    photoOf('talk'), // карточки с вопросами у костра — js/photos/
    // Четыре вопроса выходного (js/weekend-talk/, владелец 29.11.2026): как мы · тема недели · мой шаг · дело —
    // вместо шести «Итогов недели» и трёх вопросов темы («10 вопросов на выходные — каторга»)
    // «В поиске» — кому задать эти вопросы, пока пары нет (владелец 01.01.2027)
    ctx.settings.profile === 'single' && !s.pair ? h('p', { class: 'card__text' }, wt(ctx.lang).single[side.get() === 'man' ? 'man' : 'woman']) : null,
    h('p', { class: 'card__text faint' }, wt(ctx.lang).lead),
    h('ol', { class: 'talk__questions talk__questions--weekend' }, ...weekendQuestions({ week: plan.week, talk: plan.talk, side: side.get(), lang: ctx.lang })
      .map((q) => h('li', {},
        h('span', { class: 'caps talk__theme-label' }, q.label),
        h('span', { class: 'talk__q' }, q.text),
        q.note ? h('span', { class: 'talk__q-note faint' }, q.note) : null,
        q.or ? h('span', { class: 'talk__q talk__q-or' }, `${q.or.label}: ${q.or.text}`) : null,
        q.or ? h('span', { class: 'talk__q-note faint' }, q.or.author) : null))),
    h('div', { class: 'card__actions' },
      h('button', {
        type: 'button',
        class: `btn btn--block${s.mine ? ' water__drink is-done' : ' btn--gold'}`,
        'aria-pressed': String(s.mine),
        onclick: () => mark(week),
      }, svg(icons.check, 'water__drink-icon'), t('us.talk.done')),
    ),
    note ? h('p', { class: `talk__note${s.both ? ' is-both' : ''}` }, note) : null,
    ],
  }).node;
}
