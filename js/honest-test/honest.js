import { h, add } from '../core/dom.js';
import { t } from '../core/i18n.js';
import * as data from '../anketa/data.js';
import { formView } from '../anketa/form.js';
import { ht } from './texts.js';

/* ЭКРАН «ЧЕСТНЫЙ ТЕСТ» (#/honest, README.md). Те же вопросы, что блок «Мои запросы ⇄ мой вклад» «Единой анкеты
   партнёра» (1…5, 6.1, 6.2 — «Хочу» → «Моя цена» → «Что я получаю»), тем же видом и с теми же ответами: отмеченное здесь
   видно в анкете и наоборот (js/anketa/data.js). Внизу — свой итог: баланс, зона внимания, перекос. Без оценок
   («Красный флаг»): только что совпало и с чего начать. */

const open = new Set(); // всё закрыто (376)
let pulledAt = 0;

/** Часть приложения: из анкеты (сервер), иначе — по выбранной стороне. */
export function partOf(ctx) {
  return data.formOf(ctx.lang)?.part || (globalThis.document?.documentElement?.dataset.side === 'man' ? 'man' : 'woman');
}

/** Состояние вопроса — как в анкете (form.js): только при «Хочу +». «Дам взамен» по обещаниям (22.12.2026) — массив
    отметок: хоть одно «−» — перекос, все «+» — баланс, иначе — внимание. */
export function statusOf(v) {
  if (v?.want !== '+') return null;
  const g = Array.isArray(v.give) ? v.give : [v.give];
  return g.includes('-') ? 'skew' : g.every((x) => x === '+') ? 'balance' : g.some(Boolean) ? 'attention' : null;
}

/** Итог по ответам: { want, counts: { balance, attention, skew }, skew: [вопрос], attention: [вопрос] }. */
export function summary(deals, get) {
  const out = { want: 0, counts: { balance: 0, attention: 0, skew: 0 }, skew: [], attention: [] };
  for (const item of deals) {
    const v = get(`exchange.${item.key}`);
    if (v?.want === '+') out.want += 1;
    const s = statusOf(v);
    if (!s) continue;
    out.counts[s] += 1;
    if (s !== 'balance') out[s].push(item);
  }
  return out;
}

const numbered = (i) => (i.num ? `${i.num}${i.num.includes('.') ? '' : '.'} ${i.label}` : i.label);

function summaryNodes(deals, part) {
  const s = summary(deals, data.get);
  const answered = s.counts.balance + s.counts.attention + s.counts.skew;
  if (!answered) return [h('h2', { class: 'card__title' }, ht('sumTitle', part)), h('p', { class: 'faint' }, ht('sumEmpty', part))];
  return [
    h('h2', { class: 'card__title' }, ht('sumTitle', part)),
    h('p', { class: 'faint' }, ht('sumWant', part, { n: s.want, m: deals.length })),
    h('p', { class: 'honest-sum__counts' }, ht('sumCounts', part, { a: s.counts.balance, b: s.counts.attention, c: s.counts.skew })),
    ...s.skew.map((i) => h('div', { class: 'honest-sum__item', 'data-status': 'skew' }, h('b', {}, numbered(i)), h('p', {}, ht('sumSkew', part)))),
    s.attention.length ? h('div', { class: 'honest-sum__item', 'data-status': 'attention' },
      h('p', {}, ht('sumAttention', part)), h('p', {}, h('b', {}, s.attention.map(numbered).join(' · ')))) : null,
    !s.skew.length && !s.attention.length ? h('p', {}, ht('sumBalance', part)) : null,
  ];
}

export function render(view, ctx) {
  const part = partOf(ctx);
  const form = data.formOf(ctx.lang);
  const block = form?.blocks.find((b) => b.key === 'exchange');
  if (!block) {
    add(view, h('h1', { class: 'screen-title' }, ht('title', part)), h('p', { class: 'card__text' }, t('help.waiting')));
    return;
  }
  // Раз в заход: свериться с сервером (ответы могли прийти с другого телефона или из анкеты)
  if (Date.now() - pulledAt > 30000) {
    pulledAt = Date.now();
    data.pull().then((changed) => { if (changed) ctx.rerender(); }).catch(() => {});
  }
  const deals = block.items.filter((i) => i.type === 'deal');
  const sum = h('section', { class: 'card honest-sum' });
  const paint = () => sum.replaceChildren(...summaryNodes(deals, part).filter(Boolean));
  add(view,
    h('h1', { class: 'screen-title' }, ht('title', part)),
    h('p', { class: 'help__intro' }, ht('lead', part)),
    // Тот же блок анкеты, только вопросы обмена — вид один в один
    formView({ ...form, blocks: [{ ...block, items: deals }] }, { only: ['exchange'], get: data.get, set: data.set, open, onChange: paint, lang: ctx.lang }),
    sum);
  paint();
}
