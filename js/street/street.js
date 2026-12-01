import { h, svg } from '../core/dom.js';
import { toast } from '../ui/toast.js';
import { foldCard } from '../ui/fold.js';
import { icons } from '../ui/icons.js';
import { applyTask, current as currentProfile } from '../profile/profile.js';
import * as deeds from '../score/deeds.js';
import { st } from './texts.js';

/* УЛИЧНОЕ УПРАЖНЕНИЕ НЕДЕЛИ (владелец 01.12.2026: «в первый или второй месяц… растянуть на 3 месяца, и чтобы каждые
   3 месяца они повторялись, особенно для тех, кто в поиске»; «Помыть ноги мужчине» — только в отношениях).
   Тексты — на сервере (gsl/street/, поле street у недели): недели 3–11, повтор через 12 недель.
   Карточка — в 4-й день недели (первый день практики), сразу под карточкой практики. «Получилось» — +1 балл (score/deeds, вид street). */

export const DEED = 'street';
export const STREET_DAY = 4;

/** Упражнение недели в словах профиля; «только в отношениях» (pair) у «в поиске» не показываем. */
export function streetFor(ex, profile = currentProfile()) {
  if (!ex || (ex.pair && profile === 'single')) return null;
  return applyTask(ex, profile);
}

const sayItem = (s) => h('li', { class: 'say' }, h('span', { class: 'say__label' }, s.label), h('q', { class: 'say__text' }, s.text));

/** Карточка в дни практики: plan — день программы (program/index.js → dayPlan). */
export function streetCard(ctx, plan) {
  // Только 4-й день (владелец 01.12.2026: «не четвёртый и пятый, а только в четвёртый — они будут сильно загружены»)
  const ex = plan?.kind === 'flow' && plan.dayInWeek === STREET_DAY ? plan.street : null;
  if (!ex) return null;
  const done = deeds.isDone(ctx.todayIso, DEED);
  const levels = st('levels');
  return foldCard({
    id: 'street',
    cls: 'task street',
    icon: icons.footprints,
    title: st('title'),
    lead: ex.title,
    points: done ? 1 : 0,
    body: [
      h('p', { class: 'faint' }, st('lead')),
      h('p', { class: 'task__text' }, ex.text),
      ex.how?.length ? h('div', { class: 'task__block' },
        h('p', { class: 'caps task__block-title' }, st('how')),
        h('ol', { class: 'task__how' }, ...ex.how.map((s) => h('li', {}, s)))) : null,
      // Слова автора дословно — с подписью: автор и книга (тот же вид, что у задания дня)
      ex.quote?.length ? h('div', { class: 'task__block' },
        h('p', { class: 'caps task__block-title' }, st('quote')),
        ...ex.quote.map((q) => h('figure', { class: 'search-quote' },
          h('blockquote', { class: 'search-quote__text' }, q.text),
          h('figcaption', { class: 'search-quote__source' }, `— ${q.source}`)))) : null,
      // Уровни — разметка как у задания дня: точки, название, пояснение
      h('ul', { class: 'task__levels' }, ...['min', 'full', 'max'].map((k, i) => h('li', {},
        h('span', { class: 'level-dots', 'aria-hidden': 'true' }, ...[0, 1, 2].map((d) => h('i', { class: d <= i ? 'on' : '' }))),
        h('strong', {}, levels[i]),
        h('span', { class: 'dim' }, ex.levels?.[k] || '')))),
      ex.say?.length ? h('div', { class: 'task__block' },
        h('p', { class: 'caps task__block-title' }, st('say')),
        h('ul', { class: 'task__say' }, ...ex.say.map(sayItem))) : null,
      h('button', {
        type: 'button',
        class: done ? 'btn btn--block water__drink is-done' : 'btn btn--gold btn--block',
        'aria-pressed': String(done),
        onclick: () => { deeds.toggle(ctx.todayIso, DEED); if (!done) toast({ title: st('doneToast') }); },
      }, svg(icons.check, 'water__drink-icon'), done ? st('doneOk') : st('done')),
    ],
  }).node;
}
