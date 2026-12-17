import { h, svg } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { foldCard } from '../ui/fold.js';
import * as settings from '../settings/settings.js';
import * as side from '../side/side.js';
import { daysBetween } from '../core/dates.js';
import { textsOf, sourceOf } from './texts.js';
import { PLANKS, STEADY_DAYS, isDone, setDone, streak, earlier } from './log.js';

/* КАРТОЧКА «РАННИЙ СОН» в разделе «Здоровье» (владелец 11.12.2026: «если человек выбирает здоровье — ещё привычка
   раньше ложиться»; привычка с отметкой, как стакан воды). По Ольге Валяевой: цель — 21:00, но без рывков —
   «Сдвигайте отбой и подъем на полчаса. И добивайтесь устойчивого результата». Человек выбирает свою планку отбоя
   (settings.sleepAt, с какого дня — sleepSince) и отмечает вечер, когда лёг вовремя (+1 балл, score/). Неделя
   подряд на одной планке — карточка предлагает сдвинуть её на полчаса раньше; на 21:00 — «цель достигнута». */

const fill = (s, time) => s.replace('{time}', time);

/** Сколько вечеров подряд держится текущая планка (не раньше дня, когда её выбрали). */
export function steadyDays(todayIso, since) {
  const n = streak(todayIso);
  return since ? Math.min(n, Math.max(0, daysBetween(since, todayIso) + 1)) : n;
}

export function sleepCard(ctx) {
  const T = textsOf(ctx.lang);
  const who = side.get() === 'man' ? 'man' : 'woman';
  const iso = ctx.todayIso;
  const done = isDone(iso);
  const { sleepAt, sleepSince } = settings.get();
  const steady = sleepAt ? steadyDays(iso, sleepSince) >= STEADY_DAYS : false;
  const next = sleepAt ? earlier(sleepAt) : null;
  const choose = (plank) => settings.update({ sleepAt: plank, sleepSince: iso });

  const planks = h('div', { class: 'minute__picks sleep__planks', role: 'group', 'aria-label': T.plank },
    ...PLANKS.map((p) => h('button', {
      type: 'button',
      class: `minute__pick${p === sleepAt ? ' is-on' : ''}`,
      'aria-pressed': String(p === sleepAt),
      onclick: () => choose(p),
    }, h('span', { class: 'minute__pick-level' }, p))));

  const mark = h('button', {
    type: 'button',
    class: `btn btn--block water__drink${done ? ' is-done' : ' btn--gold'}`,
    'aria-pressed': String(done),
    onclick: () => setDone(iso, !done),
  }, svg(icons.check, 'water__drink-icon'), done ? T.marked[who] : T.mark[who]);

  // Неделя на планке: сдвинуть на полчаса раньше — или цель 21:00 достигнута
  const stepLine = !steady ? null : next
    ? h('div', { class: 'sleep__step' },
      h('p', { class: 'card__text' }, fill(T.step, next)),
      h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => choose(next) }, fill(T.stepBtn, next)))
    : h('p', { class: 'card__text sleep__step' }, T.goal);

  // Цитаты: о силе раннего сна и о «21:00» — женщине (книги обращаются к женщине); о постепенности — обоим
  const keys = who === 'man' ? ['shift', 'steady', 'calm'] : ['crisis', 'shift', 'steady', 'calm', 'aim'];
  const quotes = h('ul', { class: 'sleep__quotes' }, ...keys.map((k) => h('li', {},
    h('span', { class: 'sleep__quote' }, T.quotes[k]),
    h('span', { class: 'sleep__source faint' }, sourceOf(ctx.lang, k)))));

  return foldCard({
    id: 'sleep',
    cls: 'sleep',
    icon: icons.sleep,
    title: T.title,
    lead: done ? T.doneShort[who] : sleepAt ? `${T.short}: ${sleepAt}` : T.short,
    // Отметка — +1 балл, как стакан воды (score/score.js → parts.sleep)
    points: done ? 1 : 0,
    body: [
      h('p', { class: 'card__text' }, T.lead[who]),
      h('p', { class: 'water__pick' }, T.plank),
      planks,
      h('div', { class: 'card__actions' }, mark),
      stepLine,
      quotes,
    ],
  }).node;
}
