import { h, svg } from '../core/dom.js';
import { formatDate } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import { foldCard } from '../ui/fold.js';
import { toast } from '../ui/toast.js';
import { ask } from '../ui/ask.js';
import * as side from '../side/side.js';
import { practicesOf, uiOf } from './content.js';
import * as log from './log.js';

/* ПРАКТИКИ В РАЗДЕЛЕ «ЖЕНЩИНА⁺» / «МУЖЧИНА⁺» (владелец 18.12.2026). Карточка «Практики» — все практики части с
   кнопкой «Начать»; каждая начатая — своя карточка над списком: что делать, цитата Валяевой, отметки дня, счётчики
   или вопросы. Баллов дня нет — это не квест. «Убрать практику» стирает её записи (после вопроса). */

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

function quoteBlock(p) {
  return h('blockquote', { class: 'practice__quote' },
    ...p.quote.split('\n').map((line) => h('span', { class: 'practice__line' }, line)),
    h('span', { class: 'practice__source faint' }, p.source));
}

function markButton(on, label, onclick) {
  return h('button', {
    type: 'button',
    class: `btn btn--block water__drink${on ? ' is-done' : ' btn--gold'}`,
    'aria-pressed': String(on),
    onclick,
  }, svg(icons.check, 'water__drink-icon'), label);
}

/** Шапка (lead), «всё сделано сегодня» (done) и тело — по виду практики. */
export function partsOf(p, U, iso) {
  if (p.type === 'days' || p.type === 'daily') {
    const marks = log.marksOf(p.id, iso);
    const n = log.dayNo(p.id, iso);
    const k = log.fullDays(p.id, p.need);
    const lead = p.type === 'days'
      ? (n > p.days ? fill(U.doneAll, { total: p.days }) : `${fill(U.day, { n, total: p.days })} · ${fill(U.full, { k })}`)
      : `${fill(U.dayFree, { n })} · ${fill(U.full, { k })}`;
    return {
      lead,
      done: p.need.every((m) => marks.includes(m)),
      body: [h('div', { class: 'card__actions practice__marks' },
        ...p.need.map((m) => markButton(marks.includes(m), p.marks[m], () => log.toggleMark(p.id, iso, m))))],
    };
  }
  if (p.type === 'count') {
    const keys = Object.keys(p.counters);
    return {
      lead: keys.map((c) => fill(U.count, { label: p.counters[c], n: log.countOf(p.id, c) })).join(' · '),
      done: keys.some((c) => log.lastOf(p.id, c) === iso),
      // Нажал — сегодняшний раз записан; нажал ещё раз в тот же день — снят (ошибочное нажатие)
      body: keys.map((c) => {
        const last = log.lastOf(p.id, c);
        return h('div', { class: 'practice__counter' },
          markButton(last === iso, p.counters[c], () => (last === iso ? log.undoCount(p.id, c) : log.addCount(p.id, c, iso))),
          h('p', { class: 'practice__count faint' },
            fill(U.count, { label: p.counters[c], n: log.countOf(p.id, c) }),
            last ? ` · ${fill(U.last, { date: formatDate(last) })}` : ''));
      }),
    };
  }
  // questions: поле на каждый вопрос; запись — когда поле отпустили, не на каждую букву
  const total = p.questions.length;
  const k = p.questions.filter((_, i) => log.answerOf(p.id, i)).length;
  return {
    lead: fill(U.answered, { k, total }),
    done: k === total,
    body: [h('ol', { class: 'practice__questions' }, ...p.questions.map((q, i) => {
      const area = h('textarea', { class: 'textarea', rows: '2', maxlength: '2000', placeholder: U.answerPh, 'aria-label': q });
      area.value = log.answerOf(p.id, i);
      area.addEventListener('change', () => { log.setAnswer(p.id, i, area.value); toast({ title: U.saved }); });
      return h('li', {}, h('p', { class: 'practice__q' }, q), area);
    }))],
  };
}

function startedCard(p, U, iso) {
  const part = partsOf(p, U, iso);
  return foldCard({
    id: `practice-${p.id}`,
    cls: 'practice',
    icon: icons.crown,
    title: p.title,
    lead: part.lead,
    status: part.done ? h('span', { class: 'practice__done' }, svg(icons.check, 'practice__done-icon')) : null,
    body: [
      h('p', { class: 'card__text' }, p.how),
      quoteBlock(p),
      ...part.body,
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--block practice__stop',
        onclick: async () => { if (await ask({ title: U.stopAsk, yes: U.stop })) log.stop(p.id); },
      }, U.stop),
    ],
  }).node;
}

function catalog(list, U, iso) {
  return foldCard({
    id: 'practices',
    cls: 'practices',
    icon: icons.crown,
    title: U.title,
    lead: U.lead,
    body: [
      h('p', { class: 'card__text' }, U.pick),
      h('ul', { class: 'practices__list' }, ...list.map((p) => h('li', { class: 'practices__item' },
        h('p', { class: 'practices__name' }, p.title),
        h('p', { class: 'practices__short faint' }, p.short),
        log.isStarted(p.id)
          ? h('p', { class: 'practices__started faint' }, U.started)
          : h('button', { type: 'button', class: 'btn btn--ghost practices__start', onclick: () => log.start(p.id, iso) }, U.start)))),
    ],
  }).node;
}

/** Блок раздела: начатые практики карточками и список всех. */
export function practicesBlock(ctx) {
  const list = practicesOf(side.get(), ctx.lang);
  const U = uiOf(ctx.lang);
  if (!U) return null; // слова ещё едут с сервера
  const iso = ctx.todayIso;
  return h('div', { class: 'stack practices-block' },
    ...list.filter((p) => log.isStarted(p.id)).map((p) => startedCard(p, U, iso)),
    catalog(list, U, iso));
}
