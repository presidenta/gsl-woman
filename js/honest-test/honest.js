import { h } from '../core/dom.js';
import { ht } from './texts.js';

/* ИТОГ «ЧЕСТНОГО ТЕСТА» ДЛЯ ОДНОГО (README.md). Владелец 28.12.2026: «Мои запросы ⇄ мой вклад» и «Честный тест» — одна
   анкета; «главное, чтобы был ответ, даже если один человек сам заполнил… расширенный». Вопросы и ответы — раздел
   exchange анкеты (js/anketa/), экран — screens/anketa/second.js, у гостя по ссылке — anketa/public.js. Здесь только
   итог: ответ на вопрос из названия (честно: выбор за другим человеком, видно лишь свой обмен), каждая тема — что это
   значит и что сделать, в конце — с чего начать. Пропущенное — не перекос. Без оценок («Красный флаг»). */

/** Обещания темы: [{ text, mark }]; старый ответ (одна отметка на весь абзац) — на каждом. */
export function promises(item, v) {
  const parts = item.giveParts?.length > 1 ? item.giveParts : [item.give || ''];
  return parts.map((text, i) => ({ text, mark: (Array.isArray(v?.give) ? v.give[i] : v?.give) || null }));
}

/** Состояние темы: balance — всё «+»; skew — есть «−»; attention — есть «?» или пропуск; open — «Хочу» есть, а вклад весь
    пуст; no — это не нужно; think — «Хочу» под вопросом; empty — ответа нет. То же — planner anketa/compare.js. */
export function stateOf(item, v) {
  if (v?.want === '-') return 'no';
  if (v?.want === '?') return 'think';
  if (v?.want !== '+') return 'empty';
  const marks = promises(item, v).map((p) => p.mark);
  if (marks.includes('-')) return 'skew';
  if (marks.every((m) => m === '+')) return 'balance';
  return marks.some(Boolean) ? 'attention' : 'open';
}

const STATES = ['skew', 'attention', 'open', 'balance', 'no', 'think', 'empty'];

/** Итог по ответам: темы по состояниям, counts — сколько каких, answered — в скольких темах есть ответ. */
export function summary(deals, get) {
  const by = Object.fromEntries(STATES.map((s) => [s, []]));
  for (const item of deals) {
    const v = get(`exchange.${item.key}`);
    by[stateOf(item, v)].push({ item, list: promises(item, v) });
  }
  // Ближе к балансу — первым: с него и начинать
  const share = (x) => x.list.filter((p) => p.mark === '-').length / x.list.length;
  by.skew.sort((a, b) => share(a) - share(b));
  const counts = Object.fromEntries(STATES.map((s) => [s, by[s].length]));
  return { by, counts, answered: deals.length - counts.empty };
}

const numbered = (i) => (i.num ? `${i.num}${i.num.includes('.') ? '' : '.'} ${i.label}` : i.label);
const p = (text, cls) => h('p', cls ? { class: cls } : {}, text);
const line = (cap, text) => h('p', {}, h('b', {}, `${cap}: `), text);
const list = (cap, items) => [p(`${cap}:`, 'honest-sum__cap'), h('ul', { class: 'honest-sum__list' }, ...items.map((x) => h('li', {}, x.text)))];

function topic(state, { item, list: given }, part) {
  const T = (k, vars) => ht(k, part, vars);
  const having = (m) => given.filter((x) => x.mark === m);
  const blank = having(null).length;
  const body = [];
  if (state === 'balance') body.push(p(T('balance')), item.result ? line(T('gain'), item.result) : null, line(T('stepPair'), T(`step.${item.key}`)));
  if (state === 'open') body.push(p(T('open')), line(T('what'), T('openDo')));
  if (state === 'skew') body.push(p(T(having('+').length ? 'skewPart' : 'skew')), ...list(T('skewList'), having('-')), line(T('what'), T('skewDo')));
  if (state === 'attention') {
    const ask = having('?');
    body.push(p(T(ask.length ? 'attention' : 'partly')), ...(ask.length ? list(T('attentionList'), ask) : []),
      blank ? p(T('blank', { n: blank })) : null, line(T('what'), T(ask.length ? 'attentionDo' : 'partlyDo')));
  }
  return h('div', { class: 'honest-sum__item', dataset: { status: state } },
    h('p', { class: 'honest-sum__head' }, h('b', {}, numbered(item)), h('span', { class: 'honest-sum__status' }, T(`st.${state}`))), ...body);
}

/** Узлы итога. deals — темы анкеты, get — ответ по ключу, part — часть; memo — ссылка на памятку (в приложении). */
export function resultNodes(deals, get, part, { memo = null } = {}) {
  const T = (k, vars) => ht(k, part, vars);
  const s = summary(deals, get);
  const c = s.counts;
  const title = h('h2', { class: 'card__title' }, T('sumTitle'));
  const wanted = c.balance + c.attention + c.skew + c.open;
  if (!wanted) return [title, p(T('sumEmpty'), 'faint')];
  const judged = wanted - c.open;
  const lead = !judged ? T('sumOpen') : c.balance === judged ? T('sumAll') : c.balance ? T('sumSome', { a: c.balance, n: judged }) : T('sumNone');
  const names = (k) => s.by[k].map((x) => numbered(x.item)).join(' · ');
  const filled = (k) => (get(`exchange.${k}`) || []).filter?.((x) => String(x || '').trim()).length || 0;
  const [asks, gives] = [filled('asks'), filled('gives')];
  const first = s.by.skew[0] || s.by.attention[0] || s.by.open[0];
  const startKey = c.skew ? 'startSkew' : c.attention ? 'startAttention' : c.open ? 'startOpen' : 'startAll';
  return [title,
    p(lead, 'honest-sum__lead'),
    p(T('sumHonest')),
    s.answered < deals.length ? p(T('sumEarly', { n: s.answered, m: deals.length }), 'faint') : null,
    judged ? p(T('sumCounts', { a: c.balance, b: c.attention, c: c.skew }), 'honest-sum__counts') : null,
    h('h3', { class: 'caps honest-sum__sub' }, T('topics')),
    ...['skew', 'attention', 'open', 'balance'].flatMap((k) => s.by[k].map((x) => topic(k, x, part))),
    ...[['no', 'unwanted'], ['think', 'thinking'], ['empty', 'empty']].filter(([k]) => c[k]).map(([k, cap]) => h('p', { class: 'faint' }, `${T(cap)}: ${names(k)}`)),
    asks > gives ? p(T('own', { a: asks, b: gives })) : null,
    h('h3', { class: 'caps honest-sum__sub' }, T('start')),
    p(T(startKey, { t: first?.item.label }), 'honest-sum__start'),
    c.skew || c.attention ? h('p', {}, T('safe'), memo ? ' ' : null, memo) : null,
  ].filter(Boolean);
}

/** Карточка итога, которая обновляется сама: { node, paint }. */
export function resultCard(deals, get, part, opts) {
  const node = h('section', { class: 'card honest-sum' });
  const paint = () => node.replaceChildren(...resultNodes(deals, get, part, opts));
  paint();
  return { node, paint };
}
