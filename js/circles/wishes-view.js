import { h, svg } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import * as circles from './circles.js';
import * as wishes from './wishes.js';

/* ЭКРАН ЖЕЛАНИЙ НА ВЫХОДНЫЕ (wishes.js — данные).

   Обычные разделы (отдых, природа, вдвоём…) — у каждого желания мои «Да» и «Возможно» и отметка партнёра рядом;
   совпадения светятся, сверху — итог «в эти выходные вы оба хотите».

   «Близость» (владелец 13.11.2026, сборка 44: «через я-сообщение; не „для меня“, а „буду благодарна за…“; служение —
   „хочу сделать для тебя“») — отдельный блок из двух списков с одинаковыми ключами:
     «Буду благодарна (благодарен) за…» — «Да» / «Возможно»; рядом — «он хочет сделать это для тебя», если так;
     «Хочу сделать для тебя» — «Хочу сделать»; рядом — «ей будет приятно», если партнёр отметил это у себя.
   Совпадение — когда одному приятно, а второй хочет это сделать. В каждом списке — «＋ своё».
   Раскрытые разделы помнит этот экран. */

const open = new Set(); // всё закрыто (376)
const MARK_ICON = { yes: '+', maybe: '±', pass: '−', give: '✦' };

const markLabel = (m) => (m === 'give' ? t('us.wishes.giveMark') : t(`us.wishes.${m}`));

function marksRow(circle, week, w, options, mine) {
  return h('div', { class: 'wish__marks', role: 'group', 'aria-label': w.text },
    ...options.map((m) => h('button', {
      type: 'button',
      class: `wish__mark is-${m}${mine === m ? ' is-on' : ''}`,
      'aria-pressed': String(mine === m),
      onclick: () => wishes.setMark(circle, week, w.key, m),
    }, h('span', { class: 'wish__mark-sign', 'aria-hidden': 'true' }, MARK_ICON[m]), markLabel(m))));
}

function wishRow({ circle, week, w, options, mine, note, match, offer, proposed }) {
  return h('li', { class: `wish${match ? ` is-match is-${match}` : ''}${w.own ? ' is-own' : ''}${offer ? ' is-offer' : ''}${proposed && !match ? ' is-proposed' : ''}` },
    h('div', { class: 'wish__text' },
      match === 'both' ? h('span', { class: 'wish__fire', 'aria-hidden': 'true' }, '🔥') : null,
      h('span', {}, w.text),
      note ? h('span', { class: `wish__partner${match ? ' is-yes' : ''}` }, note) : null,
    ),
    marksRow(circle, week, w, options, mine),
  );
}

function addForm(circle, mode, section, placeholder) {
  const input = h('input', { class: 'input wish__new-input', maxlength: '120', placeholder, 'aria-label': t('us.wishes.add') });
  const form = h('form', { class: 'wish__new' }, input, h('button', { type: 'submit', class: 'goals__add', 'aria-label': t('us.wishes.addBtn') }, svg(icons.plus)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (wishes.addOwn(circle, mode, section, input.value)) input.value = '';
  });
  return form;
}

// fresh — сколько предложений партнёра в разделе ждут моего ответа: красный кружок у названия
function details(id, title, count, extraClass, fresh, ...body) {
  const box = h('details', { class: `wish-section${extraClass ? ` ${extraClass}` : ''}${fresh ? ' has-offers' : ''}` },
    h('summary', { class: 'wish-section__head' },
      h('span', { class: 'wish-section__title' }, title),
      fresh ? h('span', { class: 'wish-section__new', title: t('us.wishes.proposals') }, String(fresh)) : null,
      count,
      h('span', { class: 'fold__arrow' }, svg(icons.chevronRight, 'fold__chevron')),
    ),
    ...body,
  );
  box.open = open.has(id);
  box.addEventListener('toggle', () => { if (box.open) open.add(id); else open.delete(id); });
  return box;
}

/** «2 з 6» — как в анкетах (владелец 19.12.2026): отмечено мною — зелёным, всего — как есть. */
function ofChip(done, all) {
  const [before, after] = t('us.wishes.of', { n: '\u0001', m: all }).split('\u0001');
  return h('span', { class: `help__count anketa-count${done >= all && all ? ' is-done' : ''}` },
    before, h('b', { class: `anketa-count__n${done > 0 ? ' is-some' : ''}` }, String(done)), after);
}

/** Подпись под желанием: что отметил партнёр; отметила я, а он ещё нет — «ждёт его ответа». */
function noteOf(mine, theirs, partner) {
  if (theirs) return `${t('us.wishes.partner')}: ${t(`us.wishes.${theirs}`)}`;
  return partner && (mine === 'yes' || mine === 'maybe') ? t('us.wishes.waiting') : '';
}

// Обычный раздел: «Да / Возможно / Пас» у обоих
function section(circle, week, name, all, fresh) {
  const partner = circles.partnerOf(circle);
  const ids = [circle.me, partner?.id].filter(Boolean);
  const list = wishes.sectionList(circle.id, name);
  const count = list.filter((w) => (all[w.key] || {})[circle.me]).length;
  return details(`want.${name}`, t(`us.wishes.sections.${name}`), ofChip(count, list.length), '', fresh,
    h('ul', { class: 'wish-list' }, ...list.map((w) => {
      const by = all[w.key] || {};
      const theirs = partner ? by[partner.id] : null;
      return wishRow({
        circle, week, w, options: wishes.MARKS, mine: by[circle.me],
        note: noteOf(by[circle.me], theirs, partner),
        match: wishes.matchOf(by, ids),
        offer: (theirs === 'yes' || theirs === 'maybe') && !by[circle.me],
        proposed: !!partner && (by[circle.me] === 'yes' || by[circle.me] === 'maybe') && !theirs, // моё предложение ждёт его ответа
      });
    })),
    name === 'care' ? addForm(circle, 'give', 'care', t('us.wishes.givePh')) : addForm(circle, 'want', name, t('us.wishes.addPh')),
  );
}

// «Близость»: «буду благодарна за…» и «хочу сделать для тебя», совпадения — крест-накрест по ключу
function closeBlock(circle, week, all, fresh) {
  const partner = circles.partnerOf(circle);
  const pid = partner?.id;
  const receive = wishes.list(circle.id, 'want', 'close');
  const give = wishes.list(circle.id, 'give', 'close');
  const mineCount = [...receive, ...give].filter((w) => (all[w.key] || {})[circle.me]).length;

  const receiveRows = receive.map((w) => {
    const mine = (all[w.key] || {})[circle.me];
    const gives = !!pid && w.pairKey && (all[w.pairKey] || {})[pid] === 'give';
    const theirs = pid ? (all[w.key] || {})[pid] : null;
    const note = gives ? t('us.wishes.partnerGives') : noteOf(mine, theirs, partner);
    const match = gives && mine === 'yes' ? 'both' : gives && mine === 'maybe' ? 'soft' : null;
    const offer = !mine && (gives || theirs === 'yes' || theirs === 'maybe');
    const proposed = !!pid && (mine === 'yes' || mine === 'maybe') && !theirs && !gives;
    return wishRow({ circle, week, w, options: wishes.MARKS, mine, note, match, offer, proposed });
  });
  const giveRows = give.map((w) => {
    const mine = (all[w.key] || {})[circle.me];
    const wants = pid && w.pairKey ? (all[w.pairKey] || {})[pid] : null;
    const note = wants === 'yes' ? t('us.wishes.partnerWants') : wants === 'maybe' ? t('us.wishes.partnerMaybe') : '';
    const match = mine === 'give' && wants === 'yes' ? 'both' : mine === 'give' && wants === 'maybe' ? 'soft' : null;
    return wishRow({ circle, week, w, options: ['give'], mine, note, match, proposed: !!pid && mine === 'give' && !wants });
  });

  return details('close', t('us.wishes.closeTitle'), ofChip(mineCount, receive.length + give.length), 'is-close', fresh,
    h('p', { class: 'faint wish-section__lead' }, t('us.wishes.closeLead')),
    h('h3', { class: 'wish-sub' }, t('us.wishes.receive')),
    h('ul', { class: 'wish-list' }, ...receiveRows),
    addForm(circle, 'want', 'close', t('us.wishes.receivePh')),
    h('h3', { class: 'wish-sub' }, t('us.wishes.giveTitle')),
    h('ul', { class: 'wish-list' }, ...giveRows),
    addForm(circle, 'give', 'close', t('us.wishes.givePh')),
  );
}

/* «Коханий пропонує» — вверху: всё, что партнёр отметил, а я ещё нет; ответ — прямо здесь (строка уходит, когда
   отвечу), своё — в разделе. Пусто — блока нет. */
function offersBlock(circle, week, list) {
  if (!list.length) return null;
  const sectionName = (s) => (s === 'close' ? t('us.wishes.closeTitle') : t(`us.wishes.sections.${s}`));
  return h('div', { class: 'wishes__offers' },
    h('p', { class: 'caps wishes__offers-title' }, t('us.wishes.proposals'), h('span', { class: 'wish-section__new' }, String(list.length))),
    h('p', { class: 'faint wishes__offers-lead' }, t('us.wishes.proposalsLead')),
    h('ul', { class: 'wish-list' }, ...list.map(({ w, section: s, theirs }) => wishRow({
      circle, week, w, options: wishes.MARKS, mine: null, offer: true,
      note: `${sectionName(s)} · ${theirs === 'give' ? t('us.wishes.partnerGives') : `${t('us.wishes.partner')}: ${t(`us.wishes.${theirs}`)}`}`,
    }))));
}

/* ИТОГ ВНИЗУ (владелец 19.12.2026: «чтобы не перелистывать все пункты — внизу резюме, что у вас совпало, чем заняться и
   что обсудить»): совпадения по разделам — «Обоє хочете» и «Обговорити, як саме»; слова начала и конца — свои у неё и у
   него (тексты частей). */
function summaryBlock(found) {
  const sectionName = (s) => (s === 'close' ? t('us.wishes.closeTitle') : t(`us.wishes.sections.${s}`));
  const bySection = [];
  for (const w of found) {
    let g = bySection.find((x) => x.section === w.section);
    if (!g) bySection.push(g = { section: w.section, items: [] });
    g.items.push(w);
  }
  return h('div', { class: `wishes__summary${found.length ? '' : ' is-empty'}` },
    h('p', { class: 'caps wishes__summary-title' }, t('us.wishes.summaryTitle')),
    found.length ? h('p', { class: 'wishes__summary-lead' }, t('us.wishes.summaryLead')) : h('p', { class: 'faint' }, t('us.wishes.matchSoon')),
    ...bySection.map((g) => h('div', { class: 'wishes__summary-group' },
      h('p', { class: 'wishes__summary-section' }, sectionName(g.section)),
      h('ul', { class: 'wishes__summary-list' }, ...g.items.map((w) => h('li', { class: `is-${w.match}` },
        h('span', { class: 'wishes__summary-tag' }, w.match === 'both' ? `🔥 ${t('us.wishes.summaryBoth')}` : t('us.wishes.summarySoft')),
        w.text))))),
    found.length ? h('p', { class: 'wishes__summary-end' }, t('us.wishes.summaryEnd')) : null);
}

export function wishesView(circle) {
  const week = circles.weekOf();
  const all = wishes.marks(circle.id, week);
  const found = wishes.matches(circle, week);
  const offers = wishes.offers(circle, week);
  const fresh = (s) => offers.filter((o) => o.section === s).length;
  return h('section', { class: 'card wishes' },
    h('h2', { class: 'card__title' }, t('us.wishes.title')),
    h('p', { class: 'card__text faint' }, t('us.wishes.lead')),
    offersBlock(circle, week, offers),
    ...wishes.WANT_SECTIONS.map((s) => section(circle, week, s, all, fresh(s))),
    closeBlock(circle, week, all, fresh('close')),
    summaryBlock(found),
    h('button', { type: 'button', class: 'btn btn--ghost btn--block wishes__copy', onclick: () => wishes.copyLastWeek(circle, week) }, t('us.wishes.lastWeek')),
  );
}
