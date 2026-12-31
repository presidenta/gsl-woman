import { h, svg, add } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { segmented, choiceList } from '../ui/controls.js';
import { live } from '../ui/live.js';
import { toast } from '../ui/toast.js';
import { ask } from '../ui/ask.js';
import { formatDate } from '../core/i18n.js';
import * as goals from '../goals/goals.js';
import * as data from './data.js';
import { ct } from './texts.js';
import { turnedAway } from '../surveys-order/open.js';
import { get as settings } from '../settings/settings.js';

/* ЭКРАН АНКЕТЫ ПО ИДЕЯМ КНИГ ОЛЬГИ ВАЛЯЕВОЙ (#/check?id=…, README.md). Сверху — название, подпись «По идеям книги…»,
   вступление и слова автора; дальше — вопросы своего вида; внизу — итог «с чего начать». Ответы сохраняются сразу
   (data.js, ключ checks). Поля ответов строятся один раз и живут сами; итог (и список желаний) — живой блок
   (ui/live.js): ответ обновляет только его, экран целиком не перерисовывается. Без оценок («Красный флаг»): итог
   говорит, где человек сейчас и какой маленький шаг сделать. */

const partOf = () => (globalThis.document?.documentElement?.dataset.side === 'man' ? 'man' : 'woman');
const single = () => settings().profile === 'single';
const itemsOf = (check, part) => data.itemsOf(check, part, settings().profile);
const pick = (v, part) => (v && typeof v === 'object' ? v[part] || v.woman : v);

function quote(q, book) {
  if (!q?.text) return null;
  return h('figure', { class: 'check-quote' },
    h('blockquote', { class: 'check-quote__text' }, q.text),
    h('figcaption', { class: 'check-quote__source' }, `— ${ct('source', { book: ct(`book.${book}`) })}`));
}

function stepRow(title, step, part) {
  return h('div', { class: 'check-step' },
    h('p', { class: 'check-step__title' }, pick(title, part)),
    h('p', { class: 'check-step__text' }, pick(step, part)));
}

/* ---------- Шкала: «Часто · Иногда · Редко» (или «Уже так · Иногда · Пока иначе») ---------- */

function scaleQuestions(check, part) {
  const words = ct(`scale.${check.scale || 'freq'}`);
  const answers = data.peek(check.id).answers || {};
  const opts = ['often', 'sometimes', 'rarely'].map((value) => ({ value, label: words[value] }));
  return itemsOf(check, part).map((item, n) => h('div', { class: 'check-q' },
    h('p', { class: 'check-q__text' }, h('span', { class: 'check-q__n' }, `${n + 1}.`), ' ', pick(item.text, part)),
    segmented({
      options: opts,
      value: answers[item.key] || null,
      label: pick(item.text, part),
      onChange: (v) => data.change(check.id, (st) => ({ ...st, answers: { ...(st.answers || {}), [item.key]: v } })),
    })));
}

function scaleResult(check, part) {
  const words = ct(`scale.${check.scale || 'freq'}`);
  const items = itemsOf(check, part);
  const r = data.scaleResult(items, data.get(check.id).answers);
  if (!r.answered) return [h('p', { class: 'faint' }, ct('resultEmpty'))];
  const out = [h('p', { class: 'check-sum__counts' }, ct('scaleCounts', { a: r.counts.often, b: r.counts.sometimes, c: r.counts.rarely, ...words }))];
  const need = data.enough(items.length);
  if (check.verdict && r.answered < need) out.unshift(h('p', { class: 'faint' }, ct('early', { n: r.answered, m: items.length, k: need })));
  else if (check.verdict) {
    // Прямой ответ: «Уже так» — 2, «Иногда» — 1; от двух третей — наполняю, до трети — сливаю, между — поровну
    const share = (r.counts.often * 2 + r.counts.sometimes) / (r.answered * 2);
    const v = share >= 2 / 3 ? 'fill' : share <= 1 / 3 ? 'drain' : 'middle';
    out.unshift(h('p', { class: 'check-sum__verdict', dataset: { v } }, h('span', { class: 'caps' }, ct('verdict')), h('b', {}, check.verdict[v])));
  }
  if (r.grow.length) out.push(h('h3', { class: 'caps check-sum__sub' }, ct('start')), ...r.grow.map((i) => stepRow(i.text, i.step, part)));
  else if (r.counts.often === items.length) out.push(h('p', {}, ct('allGood', words)), quote(check.quoteEnd, check.book));
  return out;
}

/* ---------- Пары: выбрать ближе (a — опора, b — где расти) ---------- */

function pickQuestions(check, part) {
  const answers = data.peek(check.id).answers || {};
  return itemsOf(check, part).map((item, n) => h('div', { class: 'check-q' },
    h('p', { class: 'check-q__n caps' }, item.when ? `${n + 1} · ${item.when}` : `${n + 1}`),
    choiceList({
      options: [{ value: 'a', label: pick(item.a, part) }, { value: 'b', label: pick(item.b, part) }],
      value: answers[item.key] || null,
      label: ct('pickHint'),
      onChange: (v) => data.change(check.id, (st) => ({ ...st, answers: { ...(st.answers || {}), [item.key]: v } })),
    })));
}

function pickResult(check, part) {
  const items = itemsOf(check, part);
  const r = data.pickResult(items, data.get(check.id).answers);
  if (r.a + r.b === 0) return [h('p', { class: 'faint' }, ct('resultEmpty'))];
  const out = [h('p', { class: 'check-sum__counts' }, ct('pickCounts', { a: r.a, b: r.b }) + (r.skipped ? ct('pickSkipped', { c: r.skipped }) : ''))];
  if (r.grow.length) out.push(h('h3', { class: 'caps check-sum__sub' }, ct('pickGrow')), ...r.grow.map((i) => stepRow(i.b, i.step, part)));
  else if (!r.skipped) out.push(h('p', {}, ct('pickAll')), quote(check.quoteEnd, check.book));
  return out;
}

/* ---------- Отметки: что узнаёшь в себе ---------- */

function tickBox(label, on, onToggle) {
  const box = h('button', { type: 'button', class: 'check-tick', role: 'checkbox', 'aria-checked': String(!!on) },
    h('span', { class: 'check-tick__box' }, svg(icons.check)),
    h('span', { class: 'check-tick__text' }, label));
  box.addEventListener('click', () => {
    const next = box.getAttribute('aria-checked') !== 'true';
    box.setAttribute('aria-checked', String(next));
    onToggle(next);
  });
  return box;
}

function tickQuestions(check, part) {
  const ticked = data.peek(check.id).ticked || {};
  return [h('p', { class: 'caps check-hint' }, ct('tickHint')),
    ...itemsOf(check, part).map((item) => tickBox(pick(item.text, part), ticked[item.key],
      (on) => data.change(check.id, (st) => ({ ...st, ticked: { ...(st.ticked || {}), [item.key]: on } }))))];
}

function tickResult(check, part) {
  const marked = data.tickResult(itemsOf(check, part), data.get(check.id).ticked);
  if (!marked.length) return [h('p', { class: 'faint' }, ct('tickNone'))];
  return [h('h3', { class: 'caps check-sum__sub' }, ct('tickWay')), ...marked.map((i) => stepRow(i.text, i.step, part))];
}

/* ---------- Счёт доверия: пополнения и списания за неделю ---------- */

/** Ответы текущей недели: прошлая неделя — с чистого листа. */
function ledgerNow(id, peekOnly) {
  const v = peekOnly ? data.peek(id) : data.get(id);
  return v.week === data.weekOf() ? v : { week: data.weekOf(), plus: {}, minus: {} };
}

function ledgerQuestions(check, part) {
  const v = ledgerNow(check.id, true);
  const side = (k) => (part === 'man' ? `${k}Man` : k);
  const list = (kind, items) => h('div', { class: `check-ledger check-ledger--${kind}` },
    h('h3', { class: 'caps check-ledger__title' }, ct(kind === 'plus' ? side('ledgerPlus') : side('ledgerMinus'))),
    ...items.map((item) => tickBox(pick(item.text, part), v[kind]?.[item.key], (on) => data.change(check.id, (st) => {
      const cur = st.week === data.weekOf() ? st : { week: data.weekOf(), plus: {}, minus: {} };
      return { ...cur, [kind]: { ...(cur[kind] || {}), [item.key]: on } };
    }))));
  return [h('p', { class: 'faint check-ledger__week' }, ct('ledgerWeek', { date: formatDate(data.weekOf()) })),
    list('plus', check.plus), list('minus', check.minus)];
}

function ledgerResult(check) {
  const v = ledgerNow(check.id, false);
  const r = data.ledgerResult(v);
  if (!r.plus && !r.minus) return [h('p', { class: 'faint' }, ct('resultEmpty'))];
  return [
    h('p', { class: 'check-sum__counts' }, ct('ledgerCounts', { a: r.plus, b: r.minus })),
    // Больно было — это отдельно от счёта: одним пополнением такое не закрывается (28.12.2026)
    v.minus?.hit ? h('div', { class: 'check-step' }, h('p', { class: 'check-step__title' }, ct('ledgerHit')),
      h('a', { class: 'link-btn', href: '#/sos' }, ct('ledgerHitLink'))) : null,
    h('p', {}, r.need ? ct('ledgerAdvice', { n: r.need }) : r.plus === r.minus ? ct('ledgerEven') : ct('ledgerAhead')),
  ];
}

/* ---------- Список желаний: четыре группы, «Сбылось», «Сделать целью» ---------- */

const newId = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

function wishRow(check, w) {
  const inGoals = w.goal && goals.all().some((g) => g.id === w.goal);
  return h('li', { class: `check-wish${w.done ? ' is-done' : ''}` },
    h('button', {
      type: 'button', class: `goal__mark${w.done ? ' is-done' : ''}`, 'aria-label': w.done ? ct('wishUndo') : ct('wishDone'),
      'aria-pressed': String(!!w.done),
      onclick: () => data.change(check.id, (st) => ({ ...st, items: (st.items || []).map((x) => (x.id === w.id ? { ...x, done: !x.done } : x)) })),
    }, svg(icons.check)),
    h('div', { class: 'check-wish__body' },
    h('span', { class: 'check-wish__text' }, w.text),
    h('span', { class: 'check-wish__acts' },
      inGoals
        ? h('span', { class: 'faint check-wish__goal' }, ct('wishGoalDone'))
        : h('button', {
          type: 'button', class: 'link-btn',
          onclick: () => {
            const g = goals.add(w.text);
            if (!g) return;
            data.change(check.id, (st) => ({ ...st, items: (st.items || []).map((x) => (x.id === w.id ? { ...x, goal: g.id } : x)) }));
            toast({ title: ct('wishGoalToast') });
          },
        }, ct('wishGoal')),
      h('button', {
        type: 'button', class: 'link-btn check-wish__remove',
        onclick: async () => {
          if (!(await ask({ title: ct('wishRemoveAsk', { text: w.text }), yes: ct('wishRemove') }))) return;
          data.change(check.id, (st) => ({ ...st, items: (st.items || []).filter((x) => x.id !== w.id) }));
        },
      }, ct('wishRemove')))));
}

/** Поле «Я хочу…» группы — строится один раз и переживает обновление списка. */
function wishInput(check, group) {
  const input = h('input', { class: 'input check-wish__input', type: 'text', maxlength: '200', placeholder: ct('wishPh'), 'aria-label': `${group.title}: ${ct('wishPh')}` });
  const addWish = () => {
    const text = input.value.trim();
    if (!text) return;
    data.change(check.id, (st) => ({ ...st, items: [...(st.items || []), { id: newId(), group: group.key, text, done: false }] }));
    input.value = '';
    input.focus();
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addWish(); } });
  return h('div', { class: 'check-wish__new' }, input, h('button', { type: 'button', class: 'btn btn--gold', onclick: addWish }, ct('wishAdd')));
}

function wishesView(check) {
  const groups = check.groups.map((g) => {
    /* data-live: список обновляется сразу, даже когда курсор стоит в поле «Я хочу…» (core/busy.js — как поле чата):
       добавила желание — оно тут же в списке, поле осталось в фокусе для следующего */
    const box = h('section', { class: 'card check-wishes', 'data-live': '' },
      h('h2', { class: 'card__title' }, g.title),
      h('p', { class: 'faint check-wishes__hint' }, g.hint),
      live(() => {
        const items = (data.get(check.id).items || []).filter((w) => w.group === g.key);
        return items.length ? h('ul', { class: 'check-wishes__list' }, ...items.map((w) => wishRow(check, w))) : h('p', { class: 'faint' }, ct('wishEmpty'));
      }),
      wishInput(check, g));
    return box;
  });
  const counter = live(() => {
    const items = data.get(check.id).items || [];
    return h('p', { class: 'check-sum__counts check-wishes__count' }, ct('wishCount', { n: items.length, done: items.filter((w) => w.done).length }));
  });
  return [counter, ...groups,
    h('section', { class: 'card check-sum' },
      h('h2', { class: 'card__title' }, ct(single() ? 'wishHowSingle' : 'wishHow')),
      h('p', {}, ct('wishHowText')),
      quote(check.quoteEnd, check.book))];
}

/* ---------- Экран ---------- */

const KINDS = {
  scale: [scaleQuestions, scaleResult],
  pick: [pickQuestions, pickResult],
  tick: [tickQuestions, tickResult],
  ledger: [ledgerQuestions, ledgerResult],
};

/** id анкеты из адреса #/check?id=… */
function idFromHash() {
  return new URLSearchParams(location.hash.split('?')[1] || '').get('id');
}

export function render(view) {
  const part = partOf();
  const check = data.byId(idFromHash(), part);
  if (!check) {
    location.hash = '#/goals?open=surveys';
    return;
  }
  if (turnedAway(check.id)) return; // под замком — к списку анкет, где её замок
  const head = [
    h('h1', { class: 'screen-title' }, check.title),
    h('p', { class: 'check-by' }, ct('by', { book: ct(`book.${check.book}`) })),
    h('p', { class: 'help__intro' }, check.leadCount ? check.lead.replace('{n}', pick(check.leadCount, part)) : check.lead),
    quote(check.quote, check.book),
  ];
  if (check.type === 'wishes') {
    add(view, ...head, ...wishesView(check));
    return;
  }
  const [questions, result] = KINDS[check.type];
  add(view, ...head,
    h('section', { class: 'card check-form' }, ...questions(check, part)),
    h('section', { class: 'card check-sum' },
      h('h2', { class: 'card__title' }, ct('result')),
      live(() => h('div', { class: 'check-sum__body' }, ...result(check, part).filter(Boolean)))));
}

/** Анкеты для плашки «Анкеты» (screens/goals/goals.js): [{ id, title, node }] — строка-ссылка с подписью «По идеям
    книги Ольги Валяевой»; в каком порядке и какие показать, решает очередь анкет (js/surveys-order/). */
export function surveyLinks(part) {
  return data.list(part).map((c) => ({
    id: c.id,
    title: c.note ? `${c.title} · ${c.note}` : c.title, // под замком видна только строка названия — и для кого анкета
    node: h('a', { class: 'help__folder surveys__link', href: `#/check?id=${c.id}` },
      h('span', { class: 'help__folder-summary' }, svg(icons.check, 'help__chevron'),
        h('span', { class: 'help__folder-title' }, c.title, c.note ? h('span', { class: 'faint anketa-person__note' }, c.note) : null, h('span', { class: 'faint anketa-person__note' }, ct('byShort'))),
        svg(icons.chevronRight, 'surveys__arrow'))),
  }));
}
