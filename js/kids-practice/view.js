import { h } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { plateLink } from '../ui/plate.js';
import { KIDS_HEART_HREF, ladderTop } from '../books/kids-heart/index.js';
import { practiceText } from './texts.js';
import { KIND, LANGS, weekOf, pastWeeks, vesselOf, hourBy, hoursLast4, choicesOf, countsOf, leadersOf, hasMyChoice,
  setVessel, toggleHour, addChoice, undoChoice } from './practice.js';

/* ПРАКТИКИ В КАБИНЕТЕ РОДИТЕЛЯ («Мы» → «Семья» → «Дети»): плашка книги сверху и у каждого ребёнка — сосуд любви
   0–10, «наш час на неделе» у каждого родителя, «выбор из двух», памятка «Лестница гнева». Отметки — общие записи
   семьи: оба родителя видят, кто что отметил, и ведут практики вместе. У каждой практики — «Читать в книге». */

/** Плашка книги — над карточками детей (и когда детей ещё нет). */
export function bookPlate(lang) {
  const T = practiceText(lang);
  return plateLink({ href: KIDS_HEART_HREF, icon: icons.journal, title: T.bookTitle, lead: T.bookLead });
}

const readLink = (T) => h('a', { class: 'kp-read', href: KIDS_HEART_HREF }, T.read);


/** Блок практик ребёнка — раскрывается по нажатию. api — familyApi семьи, parents — родители семьи. */
export function kidPractice(ctx, api, parents, kid) {
  const T = practiceText(ctx.lang);
  const records = api.items(KIND);
  const week = weekOf();
  const now = vesselOf(records, kid.id, week);
  const past = pastWeeks(4).map((w) => vesselOf(records, kid.id, w)?.value).filter((v) => v !== undefined);
  const choices = choicesOf(records, kid.id);
  const counts = countsOf(choices);
  const leaders = leadersOf(choices);
  const hours = hourBy(records, kid.id, week);
  const redo = (fn) => () => { fn(); ctx.rerender(); };

  return h('details', { class: 'kp' },
    h('summary', { class: 'kid-sub kp__summary' }, T.title),
    h('p', { class: 'faint kp__meta' }, T.shared),
    // 1. Сосуд любви — одна оценка на неделю, общая
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.vesselTitle),
      h('p', { class: 'faint' }, T.vesselLead.replace('{name}', kid.name)),
      h('div', { class: 'kp__scale', role: 'group', 'aria-label': T.vesselTitle },
        ...Array.from({ length: 11 }, (_, n) => h('button', {
          type: 'button',
          class: `kp__num${now?.value === n ? ' is-on' : ''}`,
          'aria-pressed': String(now?.value === n),
          onclick: redo(() => setVessel(api, kid.id, n)),
        }, String(n)))),
      now ? h('p', { class: 'faint kp__meta' }, T.vesselBy.replace('{name}', api.name(now.by))) : null,
      past.length ? h('p', { class: 'faint kp__meta' }, T.vesselPast.replace('{list}', past.join(' · '))) : null),
    // 2. Наш час — у каждого родителя свой
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.hourTitle),
      h('p', { class: 'faint' }, T.hourLead),
      h('button', { type: 'button', class: `btn ${hours.includes(api.me) ? 'btn--gold' : 'btn--ghost'} kp__btn`, onclick: redo(() => toggleHour(api, kid.id)) },
        hours.includes(api.me) ? T.hourDone : T.hourMark),
      h('ul', { class: 'kp__parents' }, ...parents.map((p) => h('li', {},
        h('span', { class: hours.includes(p.id) ? 'gold-text' : 'faint' }, hours.includes(p.id) ? '✓' : '—'), ' ',
        h('b', {}, api.name(p.id)), ' · ',
        h('span', { class: 'faint' }, T.hourCount.replace('{n}', hoursLast4(records, kid.id, p.id))))))),
    // 3. Выбор из двух — выборы обоих родителей складываются
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.choiceTitle),
      h('p', { class: 'faint' }, T.choiceLead),
      h('div', { class: 'kp__choices' },
        ...LANGS.map((l) => h('button', {
          type: 'button',
          class: `kp__choice${leaders.includes(l) ? ' is-on' : ''}`,
          onclick: redo(() => addChoice(api, kid.id, l)),
        }, `${T.langs[l]} · ${counts[l]}`))),
      h('p', { class: 'kp__meta gold-text' }, leaders.length ? T.choiceLeader.replace('{lang}', leaders.map((l) => T.langs[l]).join(', ')) : T.choiceNone),
      choices.length ? h('p', { class: 'faint kp__meta' }, T.choiceLast.replace('{list}',
        choices.slice(-3).reverse().map((c) => `${T.langs[c.data.lang]} (${api.name(c.data.by)})`).join(' · '))) : null,
      hasMyChoice(records, kid.id, api.me) ? h('button', { type: 'button', class: 'kp-undo', onclick: redo(() => undoChoice(api, kid.id)) }, T.undo) : null),
    // 4. Памятка «Лестница гнева»
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.angerTitle),
      h('p', { class: 'faint' }, T.angerLead),
      h('p', { class: 'kp__top' }, h('span', { class: 'faint' }, T.angerTop), ' ', h('b', {}, ladderTop(ctx.lang))),
      h('p', { class: 'faint kp__meta' }, T.angerHow),
      h('ol', { class: 'kp__steps' }, ...T.angerSteps.map((x) => h('li', {}, x)))),
    h('p', { class: 'kp__meta' }, readLink(T)),
  );
}
