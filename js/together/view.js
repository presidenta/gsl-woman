import { h, svg } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import * as help from '../help/help.js';
import { content as loveContent } from '../love/love.js';
import { matches as intimMatches } from '../intim/map.js';
import * as anketa from '../anketa/data.js';
import { resultView } from '../anketa/result.js';
import { at } from '../anketa/texts.js';
import * as data from './share.js';
import { gt } from './texts.js';

/* ВКЛАДКА «АНКЕТЫ» В ПАРЕ (#/us → Пара → «Анкеты»; владелец 04.12.2026). Сверху вниз: «Единая анкета» — наш итог,
   «Пять языков любви» — как каждый видит себя и как его видит второй, чек-лист «7 чакр в паре» (у вас дома) —
   совпало / по-разному, «Карты рождения пары», «Интим 18⁺» — совпадения. Сами анкеты проходят на своих экранах. */

let anketaRes = { at: 0, pair: undefined, busy: false };
const ANKETA_FRESH_MS = 30_000;

function link(href, text) {
  return h('a', { class: 'love-card__link together__link', href }, text, svg(icons.chevronRight, 'love-card__chevron'));
}

function block(icon, title, ...body) {
  return h('section', { class: 'card together__block' },
    h('h3', { class: 'together__title' }, svg(icon, 'together__icon'), h('span', {}, title)),
    ...body);
}

/* ---------- «Единая анкета»: итог пары считает сервер ---------- */

function anketaBlock(ctx) {
  if (Date.now() - anketaRes.at > ANKETA_FRESH_MS && !anketaRes.busy) {
    anketaRes.busy = true;
    anketa.results().then((r) => {
      const before = JSON.stringify(anketaRes.pair ?? null);
      anketaRes = { at: Date.now(), pair: r?.pair || null, busy: false };
      if (JSON.stringify(anketaRes.pair) !== before) ctx.rerender();
    }).catch(() => { anketaRes = { ...anketaRes, at: Date.now(), busy: false }; });
  }
  const p = anketaRes.pair;
  let body;
  if (p?.result) body = resultView(p.result, p.name);
  else if (p) body = h('p', { class: 'faint' }, p.filled ? at('resultsMineFirst') : at('pairWait', { name: p.name }));
  else body = anketaRes.pair === undefined ? h('p', { class: 'faint' }, '…') : null;
  return block(icons.check, gt('anketa.title'), body, link('#/anketa', gt('anketa.open')));
}

/* ---------- «Пять языков любви» ---------- */

function loveBlock(name) {
  const c = loveContent(getLang());
  const mine = data.mine().love;
  const theirs = data.theirs('love');
  const names = (list) => list.filter(Boolean).map((k) => c?.kinds?.[k]?.name || k).join(' · ');
  const row = (label, list) => h('p', { class: 'together__row' }, h('span', { class: 'faint' }, label), h('b', {}, names(list) || '—'));
  const verdict = (m) => (m ? h('p', { class: `together__verdict is-${m}` }, gt(`love.${m}`)) : null);
  const ready = mine && theirs;
  if (!ready) return block(icons.heart, gt('love.title'), h('p', { class: 'faint' }, gt('love.wait')), link('#/love', gt('love.open')));
  const meSelf = [mine.me, mine.me2];
  const meSeen = [theirs.him, theirs.him2];
  const themSelf = [theirs.me, theirs.me2];
  const themSeen = [mine.him, mine.him2];
  return block(icons.heart, gt('love.title'),
    h('div', { class: 'together__pair' },
      h('p', { class: 'caps together__sub' }, gt('love.mine')),
      row(gt('love.selfMine'), meSelf),
      row(gt('love.seenMine', { name }), meSeen),
      verdict(data.loveMatch(meSelf, meSeen))),
    h('div', { class: 'together__pair' },
      h('p', { class: 'caps together__sub' }, gt('love.theirs', { name })),
      row(gt('love.selfTheirs'), themSelf),
      row(gt('love.seenTheirs'), themSeen),
      verdict(data.loveMatch(themSelf, themSeen))),
    link('#/love', gt('love.open')));
}

/* ---------- Чек-лист «7 чакр в паре» ---------- */

function chakraGroup() {
  const item = help.content(getLang())?.items?.find((i) => i.key === 'surveys');
  return item?.groups?.find((g) => g.check) || null;
}

function chakraBlock(name) {
  const g = chakraGroup();
  const list = g ? data.chakraPairs(g.sections, data.mine().chakra, data.theirs('chakra')) : [];
  const open = link('#/goals', gt('chakra.open'));
  if (!list.length) return block(icons.sparkle, gt('chakra.title'), h('p', { class: 'faint' }, gt('chakra.wait')), open);
  const L = g.labels;
  const answer = (x, v) => {
    if (x.part === 'p2') return v ? L.ans.yes : L.ans.no;
    if (x.part === 'place') return L.place.now[g.places.indexOf(v)] || v;
    return v === 'N' && x.q.score?.never ? L.ans.now.never : L.ans.now[v] || v;
  };
  // Часть 1 — заголовок вопроса; часть 2 («Да · Нет») — сам вопрос строки «У вас дома»
  const question = (x) => (x.part === 'p2' ? x.q.now : x.q.t);
  const all = list.flatMap((c) => c.items);
  const same = all.filter((x) => x.same).length;
  const folders = list.map((c) => h('details', { class: 'help__folder together__chakra' },
    h('summary', { class: 'help__folder-summary' }, svg(icons.chevronRight, 'help__chevron'),
      h('span', { class: 'help__folder-title' }, c.chakra.title.split(' — ')[0]),
      h('span', { class: 'help__count' }, `${c.items.filter((x) => x.same).length}/${c.items.length}`)),
    h('ul', { class: 'help__folder-body together__list' }, ...c.items.map((x) => h('li', { class: x.same ? 'is-same' : 'is-apart' },
      h('span', { class: 'together__mark' }, x.same ? '✓' : '↔'),
      h('span', {}, question(x), ' — ',
        x.same ? h('b', {}, answer(x, x.mine))
          : [h('b', {}, `${gt('chakra.you')}: ${answer(x, x.mine)}`), ' · ', h('b', {}, `${name}: ${answer(x, x.theirs)}`)]))))));
  return block(icons.sparkle, gt('chakra.title'),
    h('p', { class: 'together__sum' }, gt('chakra.sum', { n: all.length, a: same, b: all.length - same })),
    ...folders, open);
}

/* ---------- Карты рождения и «Интим 18⁺» ---------- */

function chartsBlock(name) {
  const mine = data.mine().birth;
  const theirs = data.theirs('birth');
  let body;
  if (!mine) body = h('p', { class: 'faint' }, gt('charts.waitMine'));
  else if (!theirs) body = h('p', { class: 'faint' }, gt('charts.waitTheirs', { name }));
  else body = h('p', { class: 'card__text' }, gt('charts.lead'));
  return block(icons.natal || icons.sparkle, gt('charts.title'), body, mine && theirs ? link('#/charts?pair', gt('charts.open')) : link('#/anketa', gt('anketa.open')));
}

function intimBlock() {
  const n = intimMatches().length;
  return block(icons.rings, gt('intim.title'), h('p', { class: 'faint' }, gt('intim.lead')),
    h('p', { class: 'together__sum' }, gt('intim.count', { n })), link('#/intim', gt('intim.open')));
}

/** Вкладка целиком; пары нет — null. */
export function togetherView(ctx) {
  if (!data.pairNow()) return null;
  const name = data.partnerName();
  return h('div', { class: 'together' },
    h('p', { class: 'help__intro together__intro' }, gt('intro')),
    anketaBlock(ctx),
    loveBlock(name),
    chakraBlock(name),
    chartsBlock(name),
    intimBlock());
}

export const tabLabel = () => gt('tab');

/** Подсказка на пустой «Семье», когда пара связана: второй родитель войдёт сам. */
export function familyHint() {
  if (!data.pairNow()) return null;
  return h('p', { class: 'faint together__family' }, gt('family', { name: data.partnerName() }));
}
