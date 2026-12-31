import { h, add } from '../../core/dom.js';
import { t } from '../../core/i18n.js';
import * as data from '../../anketa/data.js';
import { formView, SECOND } from '../../anketa/form.js';
import { secondResultView } from '../../anketa/result.js';
import { at } from '../../anketa/texts.js';
import { ht } from '../../honest-test/texts.js';
import { resultCard } from '../../honest-test/honest.js';

/* ВТОРАЯ АНКЕТА — «ЧЕСТНЫЙ ТЕСТ» (#/deal; прежний адрес теста #/honest ведёт сюда же). Владелец 28.12.2026: «Мои запросы ⇄
   мой вклад» и «Честный тест» объединить — вопросы были одни и те же. Ответы (exchange.*) и ссылка для второго человека —
   прежние (js/anketa/). Внизу — личный итог (js/honest-test/): он есть и тогда, когда заполнил один; под ним — итог для
   двоих: с парой и с каждым, кто заполнил по ссылке. */

const open = new Set();
let results = null;
let loading = false;
let pulledAt = 0;
globalThis.addEventListener?.('hashchange', () => { pulledAt = 0; }, true); // пришли на экран — итоги спросить заново

function load(ctx) {
  if (loading) return;
  loading = true;
  data.send().catch(() => {})
    .then(() => data.results())
    .then((r) => { results = r; })
    .catch(() => { results = results || { error: true }; })
    .finally(() => { loading = false; ctx.rerender(); });
}

/** Часть приложения: из анкеты (сервер), иначе — по выбранной стороне. */
export function partOf(ctx) {
  return data.formOf(ctx.lang)?.part || (globalThis.document?.documentElement?.dataset.side === 'man' ? 'man' : 'woman');
}

function resultsCard() {
  const body = [];
  if (!results) body.push(h('p', { class: 'faint' }, '…'));
  else if (results.error) body.push(h('p', { class: 'faint' }, at('offline')));
  else {
    const people = [results.pair && { ...results.pair, pair: true }, ...results.guests].filter(Boolean);
    if (!people.length) body.push(h('p', { class: 'faint' }, at('secondNone')));
    for (const p of people) {
      body.push(h('details', { class: 'help__folder anketa-person' },
        h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, p.name, p.pair ? h('span', { class: 'chip chip--muted anketa-tag' }, at('pairTag')) : null)),
        h('div', { class: 'help__folder-body' }, p.result ? secondResultView(p.result, p.name)
          : h('p', { class: 'faint' }, p.pair && !p.filled ? at('pairWait', { name: p.name }) : at('resultsMineFirst')))));
    }
  }
  return h('section', { class: 'card anketa-results' },
    h('h2', { class: 'card__title' }, at('secondResults')),
    h('p', { class: 'card__text' }, at('secondResultsLead')),
    ...body);
}

export function render(view, ctx) {
  const form = data.formOf(ctx.lang);
  const block = form?.blocks.find((b) => SECOND.includes(b.key));
  const part = partOf(ctx);
  if (!block) {
    add(view, h('h1', { class: 'screen-title' }, ht('title', part)), h('p', { class: 'card__text' }, t('help.waiting')));
    return;
  }
  if (Date.now() - pulledAt > 30000) {
    pulledAt = Date.now();
    data.pull().then((changed) => { if (changed) ctx.rerender(); }).catch(() => {}).finally(() => load(ctx));
  }
  const mine = resultCard(block.items.filter((i) => i.type === 'deal'), data.get, part, {
    memo: h('a', { class: 'honest-sum__memo', href: '#/archive?open=notfit' }, at('memo')), // «Когда задание не подходит» — открыта без ключа
  });
  add(view,
    h('h1', { class: 'screen-title' }, ht('title', part)),
    formView(form, { second: true, get: data.get, set: data.set, open, lang: ctx.lang, onChange: mine.paint }),
    mine.node,
    resultsCard(),
    h('p', { class: 'faint' }, at('secondSend')),
    h('a', { class: 'btn btn--ghost btn--block', href: '#/anketa' }, at('secondBack')));
}
