import { h, svg } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import * as help from '../help/help.js';
import { content as loveContent } from '../love/love.js';
import * as anketa from '../anketa/data.js';
import { resultView, secondResultView } from '../anketa/result.js';
import { ht } from '../honest-test/texts.js';
import * as data from './share.js';
import { gt } from './texts.js';

/* ВКЛАДКА «АНКЕТЫ» В ПАРЕ (#/us → Пара → «Анкеты»; владелец 04.12.2026). Сверху вниз: «Единая анкета» — наш итог,
   «Пять языков любви» — как каждый видит себя и как его видит второй, чек-лист «7 чакр в паре» (у вас дома) —
   совпало / по-разному, «Карты рождения пары». Интим — внутри итога «Единой анкеты» (один итог, владелец 04.12.2026:
   «анкета — она и в Африке анкета», отдельным блоком не дублируем). Сами анкеты проходят на своих экранах.

   Только итоги пары (владелец 05.12.2026: «ссылки выводят в личную анкету… чтобы действительно выводили итоги анкет,
   которые заполнили два разных участника»): готово — итог прямо здесь, без ссылки в личную анкету; нет итога — ясно,
   чья часть пустая; ссылка — одна, «заполнить свою», и только когда пустая твоя. Карты пары — ссылка на сами карты
   пары (это итог). */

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
  const title = gt('anketa.title');
  if (p?.result) return [block(icons.check, title, resultView(p.result, p.name)), block(icons.check, ht('short'), secondResultView(p.result, p.name))];
  if (p === undefined) return block(icons.check, title, h('p', { class: 'faint' }, '…'));
  // p.filled — заполнена ли своя часть (сервер); пары у сервера ещё нет — ждём, что скажет
  if (!p || !p.filled) return block(icons.check, title, h('p', { class: 'faint' }, gt('anketa.waitMine')), link('#/anketa', gt('anketa.fill')));
  return block(icons.check, title, h('p', { class: 'faint' }, gt('anketa.waitTheirs', { name: p.name || data.partnerName() })));
}

/* ---------- «Пять языков любви» ---------- */

function loveBlock(name) {
  const c = loveContent(getLang());
  const mine = data.mine().love;
  const theirs = data.theirs('love');
  const names = (list) => list.filter(Boolean).map((k) => c?.kinds?.[k]?.name || k).join(' · ');
  const row = (label, list) => h('p', { class: 'together__row' }, h('span', { class: 'faint' }, label), h('b', {}, names(list) || '—'));
  const verdict = (m) => (m ? h('p', { class: `together__verdict is-${m}` }, gt(`love.${m}`)) : null);
  // Нет итога — чья часть пустая; ссылка — только на свою
  if (!mine) return block(icons.heart, gt('love.title'), h('p', { class: 'faint' }, gt('love.waitMine')), link('#/love', gt('love.fill')));
  if (!theirs) return block(icons.heart, gt('love.title'), h('p', { class: 'faint' }, gt('love.waitTheirs', { name })));
  const meSelf = [mine.me, mine.me2];
  const meSeen = [theirs.him, theirs.him2];
  const themSelf = [theirs.me, theirs.me2];
  const themSeen = [mine.him, mine.him2];
  /* Итог пары по Чепмену (владелец 05.12.2026: «подумай логически, нужен ли…»): языки у партнёров и не обязаны
     совпадать — итог в том, знает ли каждый язык второго (совпало ли «как видит» с «по анкете») и что делать: любить
     второго на ЕГО языке. Поэтому вверху — зачем, внизу — подсказка, как радовать второго. */
  // Общие языки — свой «о себе» с его «о себе» (раньше было в итоге «Единой анкеты», оттуда убрано 05.12.2026)
  const shared = meSelf.filter(Boolean).filter((k) => themSelf.includes(k));
  return block(icons.heart, gt('love.title'),
    h('p', { class: 'faint together__why' }, gt('love.why')),
    h('p', { class: 'together__sum' }, shared.length ? gt('love.shared', { list: names(shared) }) : gt('love.sharedApart')),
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
    names(themSelf) ? h('p', { class: 'together__tip' }, gt('love.tip', { list: names(themSelf), name })) : null);
}

/* ---------- Чек-лист «7 чакр в паре» ---------- */

function chakraGroup() {
  const item = help.content(getLang())?.items?.find((i) => i.key === 'surveys');
  return item?.groups?.find((g) => g.check) || null;
}

function chakraBlock(name) {
  const g = chakraGroup();
  const list = g ? data.chakraPairs(g.sections, data.mine().chakra, data.theirs('chakra')) : [];
  // Нет итога — чья часть пустая; ссылка — только на свою (чек-лист живёт в «Артефактах» → «Анкеты»)
  if (!data.mine().chakra) return block(icons.sparkle, gt('chakra.title'), h('p', { class: 'faint' }, gt('chakra.waitMine')), link('#/goals', gt('chakra.fill')));
  if (!list.length) return block(icons.sparkle, gt('chakra.title'), h('p', { class: 'faint' }, gt('chakra.waitTheirs', { name })));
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
    ...folders);
}

/* ---------- Карты рождения ---------- */

function chartsBlock(name) {
  const mine = data.mine().birth;
  const theirs = data.theirs('birth');
  const icon = icons.natal || icons.sparkle;
  if (!mine) return block(icon, gt('charts.title'), h('p', { class: 'faint' }, gt('charts.waitMine')), link('#/anketa', gt('charts.fill')));
  if (!theirs) return block(icon, gt('charts.title'), h('p', { class: 'faint' }, gt('charts.waitTheirs', { name })));
  // Готово — ссылка на сами карты пары: это и есть итог
  return block(icon, gt('charts.title'), h('p', { class: 'card__text' }, gt('charts.lead')), link('#/charts?who=pair', gt('charts.open')));
}

/** Вкладка целиком; пары нет — null. */
export function togetherView(ctx) {
  if (!data.pairNow()) return null;
  const name = data.partnerName();
  // data-listen — кусок для чтения на экране «Мы» (там чат): у него свои кнопки «Слушать» (js/listen/)
  return h('div', { class: 'together', 'data-listen': '' },
    h('p', { class: 'help__intro together__intro' }, gt('intro')),
    anketaBlock(ctx),
    loveBlock(name),
    chakraBlock(name),
    chartsBlock(name));
}

export const tabLabel = () => gt('tab');

/** Подсказка на пустой «Семье», когда пара связана: второй родитель войдёт сам. */
export function familyHint() {
  if (!data.pairNow()) return null;
  return h('p', { class: 'faint together__family' }, gt('family', { name: data.partnerName() }));
}
