import { h, svg } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { foldCard } from '../ui/fold.js';
import { icons } from '../ui/icons.js';
import { toast } from '../ui/toast.js';
import * as deeds from '../score/deeds.js';
import { endButton, backTo } from '../fold-end/fold-end.js';
import { CONTENT_EVENT } from '../listen/listen.js';
import { fullTask, listenTitle, oftenLine } from './blocks.js';
import { tm } from './texts.js';

/* ВТОРОЕ ЗАДАНИЕ ДНЯ И ПОВТОР (владелец 23.12.2026). Тексты — с сервера: у недели поле second { day, …задание },
   у задания — b { title, text } (вариант Б: приходит в день повтора). */

export const DEED = 'second';

/** Второе задание дня — в свой день недели, под заданием дня. «Получилось» — +1 балл (score/deeds, вид second). */
export function secondCard(ctx, plan) {
  const task = plan?.second;
  if (!task) return null;
  const done = deeds.isDone(ctx.todayIso, DEED);
  return foldCard({
    id: 'second',
    cls: 'task tm-second',
    icon: icons.sparkle,
    title: tm('second'),
    lead: h('span', {}, `«${task.title}»`, task.subtitle ? h('span', { class: 'fold__lead-sub task__subtitle' }, task.subtitle) : null),
    keepLead: true,
    points: done ? 1 : 0,
    body: [
      h('div', { 'data-listen': '', class: 'tm-listen' },
        listenTitle(task.title),
        ...fullTask(task),
        oftenLine()),
      h('button', {
        type: 'button',
        class: done ? 'btn btn--block water__drink is-done' : 'btn btn--gold btn--block',
        'aria-pressed': String(done),
        onclick: () => { deeds.toggle(ctx.todayIso, DEED); if (!done) toast({ title: tm('doneToast') }); },
      }, svg(icons.check, 'water__drink-icon'), done ? tm('doneOk') : tm('done')),
    ],
  }).node;
}

/* Что раскрыто стрелочкой в повторе — помнится до перезагрузки: экран перерисовывается на каждую запись, раскрытое
   задание не должно схлопываться (владелец: «экран дёргается»). */
const opened = new Set();
const keyOf = (r) => `${r.fromWeek}:${r.task.title}`;

/** Один навык в повторе: вариант Б (если есть) или текст задания; стрелочка справа раскрывает задание целиком. */
function repeatItem(r) {
  const key = keyOf(r);
  const b = r.task.b;
  const full = h('div', { class: 'tm-full', 'data-listen': '', hidden: !opened.has(key) },
    listenTitle(r.task.title),
    ...fullTask(r.task));
  const arrow = h('button', {
    type: 'button',
    class: 'tm-arrow',
    'aria-label': tm('open'),
    'aria-expanded': String(opened.has(key)),
    'data-tip': tm('open'),
  }, svg(icons.chevronRight, 'tm-arrow__icon'));
  const item = h('li', { class: 'repeat__item tm-repeat' },
    h('div', { class: 'repeat__head' },
      h('strong', { class: 'repeat__title' }, r.task.title),
      b ? h('span', { class: 'tm-tag' }, tm('variantB')) : null),
    h('p', { class: 'faint repeat__from' }, tm('from', { week: r.fromWeek })),
    b ? h('div', { class: 'tm-more' },
      h('p', { class: 'caps tm-more__title' }, tm('today', { title: b.title })),
      h('p', { class: 'card__text' }, b.text))
      : h('p', { class: 'card__text' }, r.task.text),
    arrow,
    full);
  full.append(endButton(r.task.title, () => toggle(false)));

  function toggle(open) {
    if (open) opened.add(key); else opened.delete(key);
    full.hidden = !open;
    arrow.setAttribute('aria-expanded', String(open));
    arrow.classList.toggle('is-open', open);
    if (open) document.dispatchEvent(new Event(CONTENT_EVENT)); // «Слушать» у раскрытого задания
    else backTo(arrow);
  }
  arrow.classList.toggle('is-open', opened.has(key));
  arrow.addEventListener('click', () => toggle(full.hidden));
  return item;
}

/* Повтор по графику (program/repeats.js): в дни 4 и 5 — навыки прошлых недель. Ритм («раз в месяц») не показываем —
   внизу «По возможности повторяй как можно чаще» (владелец 23.12.2026). */
export function repeatCard(plan) {
  if (!plan?.repeats?.length) return null;
  return foldCard({
    id: 'repeat',
    cls: 'repeat',
    icon: icons.refresh,
    title: t('repeat.title'),
    lead: plan.repeats.map((r) => r.task.title).join(' · '),
    body: [
      h('p', { class: 'card__text' }, t('repeat.lead')),
      h('ul', { class: 'repeat__list' }, ...plan.repeats.map(repeatItem)),
      oftenLine(),
    ],
  }).node;
}
