import { h } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { plateLink } from '../ui/plate.js';
import { ANGER } from '../books/kids-heart/parts/p6.js';
import { KIDS_HEART_HREF } from '../books/kids-heart/index.js';
import { practiceText } from './texts.js';
import { LANGS, weekOf, pastWeeks, stateOf, setVessel, toggleHour, addChoice, undoChoice, countsOf, leadersOf, hoursLast4 } from './practice.js';

/* ПРАКТИКИ В КАБИНЕТЕ РОДИТЕЛЯ («Мы» → «Семья» → «Дети»): плашка книги сверху и у каждого ребёнка — сосуд любви
   0–10, «наш час на неделе», «выбор из двух», памятка «Лестница гнева». У каждой практики — «Читать в книге». */

/** Плашка книги — над карточками детей (и когда детей ещё нет). */
export function bookPlate(lang) {
  const T = practiceText(lang);
  return plateLink({ href: KIDS_HEART_HREF, icon: icons.journal, title: T.bookTitle, lead: T.bookLead });
}

const readLink = (T) => h('a', { class: 'kp-read', href: KIDS_HEART_HREF }, T.read);

// Вершина «Лестницы гнева» — дословно из книги (первая ступень главы 10)
const ladderTop = () => ANGER.sections.find((s) => s.title.startsWith('Лестница гнева')).entries[0].text;

/** Блок практик ребёнка — раскрывается по нажатию. */
export function kidPractice(ctx, circleId, kid) {
  const T = practiceText(ctx.lang);
  const s = stateOf(circleId, kid.id);
  const week = weekOf();
  const now = s.vessel[week];
  const past = pastWeeks(4).map((w) => s.vessel[w]).filter((v) => v !== undefined);
  const counts = countsOf(s.choices);
  const leaders = leadersOf(s.choices);
  const redo = (fn) => () => { fn(); ctx.rerender(); };

  return h('details', { class: 'kp' },
    h('summary', { class: 'kid-sub kp__summary' }, T.title),
    // 1. Сосуд любви
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.vesselTitle),
      h('p', { class: 'faint' }, T.vesselLead.replace('{name}', kid.name)),
      h('div', { class: 'kp__scale', role: 'group', 'aria-label': T.vesselTitle },
        ...Array.from({ length: 11 }, (_, n) => h('button', {
          type: 'button',
          class: `kp__num${now === n ? ' is-on' : ''}`,
          'aria-pressed': String(now === n),
          onclick: redo(() => setVessel(circleId, kid.id, n)),
        }, String(n)))),
      past.length ? h('p', { class: 'faint kp__meta' }, T.vesselPast.replace('{list}', past.join(' · '))) : null),
    // 2. Наш час
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.hourTitle),
      h('p', { class: 'faint' }, T.hourLead),
      h('button', { type: 'button', class: `btn ${s.hour[week] ? 'btn--gold' : 'btn--ghost'} kp__btn`, onclick: redo(() => toggleHour(circleId, kid.id)) },
        s.hour[week] ? T.hourDone : T.hourMark),
      h('p', { class: 'faint kp__meta' }, T.hourCount.replace('{n}', hoursLast4(s.hour)))),
    // 3. Выбор из двух
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.choiceTitle),
      h('p', { class: 'faint' }, T.choiceLead),
      h('div', { class: 'kp__choices' },
        ...LANGS.map((l) => h('button', {
          type: 'button',
          class: `kp__choice${leaders.includes(l) ? ' is-on' : ''}`,
          onclick: redo(() => addChoice(circleId, kid.id, l)),
        }, `${T.langs[l]} · ${counts[l]}`))),
      h('p', { class: 'kp__meta gold-text' }, leaders.length ? T.choiceLeader.replace('{lang}', leaders.map((l) => T.langs[l]).join(', ')) : T.choiceNone),
      s.choices.length ? h('button', { type: 'button', class: 'kp-undo', onclick: redo(() => undoChoice(circleId, kid.id)) }, T.undo) : null),
    // 4. Памятка «Лестница гнева»
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.angerTitle),
      h('p', { class: 'faint' }, T.angerLead),
      h('p', { class: 'kp__top' }, h('span', { class: 'faint' }, T.angerTop), ' ', h('b', {}, ladderTop())),
      h('ol', { class: 'kp__steps' }, ...T.angerSteps.map((x) => h('li', {}, x)))),
    h('p', { class: 'faint kp__meta' }, T.device, ' ', readLink(T)),
  );
}
