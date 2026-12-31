import { h } from '../core/dom.js';
import { at, supportText } from './texts.js';

/* «НАШ ИТОГ» — итог двух анкет (сервер считает его сам: planner gsl/anketa/compare.js). Без процентов (владелец
   26.11.2026): по блокам «совпало · попробовать · обсудить»; интим — как все блоки (с 08.12.2026 видны все ответы, гостю —
   с согласия участника, иначе «скрыто»); данные рождения сюда не
   приходят вовсе. resultView(result, them) — them — имя второго человека. Один вид в приложении и на странице гостя. */

const KINDS = ['together', 'tryIt', 'talk', 'differ', 'info'];
// «+» → «+ да» и т. п.; варианты и свои строки — как есть
// («?» в интиме — «может быть», в остальной анкете — «обсудить»)
const word = (v, intim) => (v == null ? '—' : intim && v === '?' ? `? ${at('maybe').toLowerCase()}` : at('answer')[v] || v);

function rows(list, kind, them, intim) {
  return h('ul', { class: `anketa-res__list anketa-res__list--${kind}` }, ...list.map((r) => h('li', {},
    h('span', { class: 'anketa-res__label' }, r.label),
    r.no ? h('span', { class: 'faint' }, ` — ${at('no')}`) : null,
    r.note ? h('span', { class: 'anketa-res__note' }, r.note) : null,
    kind !== 'together' || r.mine !== r.theirs
      ? h('span', { class: 'anketa-res__answers' },
        h('span', {}, `${at('me')}: ${word(r.mine, intim)}`), h('span', {}, `${them}: ${word(r.theirs, intim)}`))
      : null)));
}

function section(title, kind, node) {
  return h('div', { class: `anketa-res__part anketa-res__part--${kind}` }, h('p', { class: 'caps anketa-res__cap' }, title), node);
}

function exchangeView(list) {
  return h('ul', { class: 'anketa-res__list' }, ...list.map((s) => h('li', {},
    h('span', { class: 'anketa-res__label' }, s.title),
    h('span', { class: 'anketa-res__status', dataset: { status: s.open ? 'dealOpen' : s.status } }, at(s.open ? 'dealOpen' : s.status === 'skew' ? 'skewRow' : s.status)))));
}

const SECOND = ['exchange']; // «Честный тест» — вторая анкета, у неё свой итог

function blockView(b, them, opts = {}) {
  const parts = [];
  if (b.locked) {
    parts.push(h('p', { class: 'faint anketa-res__locked' }, `🔒 ${at('intimLocked', { them })}`));
    // Страница гостя: «Попросить открыть» или «Просьба отправлена» (opts.ask — узел от страницы, 22.12.2026)
    if (opts.ask) parts.push(opts.ask);
  } else if (b.pending) {
    // Раздел виден всегда (18.12.2026); общего пока нет — кто ещё заполняет
    const f = b.filled || {};
    parts.push(h('p', { class: 'faint' }, f.mine && f.theirs ? at('noCommon') : f.mine && !f.theirs ? at('pendingThem', { them }) : !f.mine && f.theirs ? at('pendingMine') : at('pendingBoth')));
  } else {
    for (const kind of KINDS) if (b[kind]?.length) parts.push(section(at(kind), kind, rows(b[kind], kind, them, b.key === 'intim')));
    if (b.support?.length) {
      parts.push(section(at('supportTitle'), 'support', h('ul', { class: 'anketa-res__list' }, ...b.support.map((s) => h('li', {},
        h('span', { class: 'anketa-res__label' }, s.label),
        h('span', { class: 'anketa-res__status', dataset: { status: s.kind } },
          `${supportText(s, them)} — ${at(s.kind).toLowerCase()}`))))));
    }
    if (b.exchange?.mine.length) parts.push(section(at('exchangeMine'), 'exchange', exchangeView(b.exchange.mine)));
    if (b.exchange?.theirs.length) parts.push(section(at('exchangeTheirs', { them }), 'exchange', exchangeView(b.exchange.theirs)));
  }
  if (opts.bare) return h('div', { class: 'anketa-res__block' }, ...parts);
  const c = b.counts || {};
  return h('details', { class: 'help__folder anketa-res__block' },
    h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, b.title),
      b.locked ? h('span', { class: 'help__count' }, '🔒')
        : (c.together || c.tryIt || c.talk) ? h('span', { class: 'help__count' }, at('totals', { a: c.together || 0, b: c.tryIt || 0, c: c.talk || 0 })) : null),
    h('div', { class: 'help__folder-body' }, ...parts));
}

/** Весь итог: строка «совпало · попробовать · обсудить» и блоки. opts.ask — узел под замком интима (страница гостя). */
export function resultView(result, them, opts = {}) {
  const t = result.totals;
  return h('div', { class: 'anketa-res' },
    h('p', { class: 'anketa-res__totals' },
      h('span', { class: 'anketa-res__num anketa-res__num--together' }, String(t.together), ' ', at('together').toLowerCase()),
      h('span', { class: 'anketa-res__num anketa-res__num--try' }, String(t.tryIt), ' ', at('tryIt').toLowerCase()),
      h('span', { class: 'anketa-res__num anketa-res__num--talk' }, String(t.talk), ' ', at('talk').toLowerCase())),
    ...result.blocks.filter((b) => !SECOND.includes(b.key)).map((b) => blockView(b, them, opts)));
}

/** Итог второй анкеты: у каждого — баланс, зона внимания, перекос; рядом — запросы, обязательства, красная линия. */
export function secondResultView(result, them) {
  return h('div', { class: 'anketa-res' }, ...result.blocks.filter((b) => SECOND.includes(b.key)).map((b) => blockView(b, them, { bare: true })));
}
