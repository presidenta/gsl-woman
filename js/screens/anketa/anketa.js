import { h, add, svg } from '../../core/dom.js';
import { icons } from '../../ui/icons.js';
import { t } from '../../core/i18n.js';
import { toast } from '../../ui/toast.js';
import { ask } from '../../ui/ask.js';
import * as data from '../../anketa/data.js';
import { request } from '../../account/session.js';
import { formView } from '../../anketa/form.js';
import { resultView } from '../../anketa/result.js';
import { at } from '../../anketa/texts.js';
import { myMarks, setMark, keyOf, ownList, addOwn, removeOwn } from '../../intim/map.js';

/* ЭКРАН «ЕДИНАЯ АНКЕТА ПАРТНЁРА» (#/anketa; #/anketa?result — сразу к «Нашему итогу»). Владелец 26.11.2026: анкета — в
   «Артефактах» → «Анкеты»; «Наш итог» — с парой и с каждым, кому отправилась анкета, «даже если пара не создана»;
   «Отправить анкету» — ссылкой, которую человек заполняет без входа (страница anketa.html), «как реферальная».
   Модуль — js/anketa/ (README.md). */

const open = new Set(['life']);
let results = null; // последний ответ сервера — без мигания при перерисовке
let loading = false;
let pulledAt = 0;

async function share() {
  try {
    const url = await data.link();
    const text = at('shareText', { url });
    if (navigator.share) {
      try { await navigator.share({ title: at('title'), text, url }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    }
    await navigator.clipboard?.writeText(url);
    toast({ title: at('copied'), text: url });
  } catch {
    toast({ title: at('offline') });
  }
}

async function copy() {
  try {
    const url = await data.link();
    await navigator.clipboard?.writeText(url);
    toast({ title: at('copied'), text: url });
  } catch {
    toast({ title: at('offline') });
  }
}

function load(ctx) {
  if (loading) return;
  loading = true;
  data.send().catch(() => {})
    .then(() => data.results())
    .then((r) => { results = r; })
    .catch(() => { results = results || { error: true }; })
    .finally(() => { loading = false; ctx.rerender(); });
}

/* Раскрытые люди — переживают перерисовку (перенос в раздел, синхронизация) */
const openPeople = new Set();

function personResult({ id, name, tag, note, ask, result, wait, move, intim, onHide }) {
  const node = h('details', { class: 'help__folder anketa-person' },
    h('summary', { class: 'help__folder-summary' },
      h('span', { class: 'help__folder-title' }, name, tag ? h('span', { class: 'chip chip--muted anketa-tag' }, tag) : null,
        // «Попросил у администратора доступ к приложению» — словами, а не значком (владелец 01.12.2026)
        note ? h('span', { class: 'anketa-person__note' }, note) : null,
        // «Просит открыть интим» — красной строкой, чтобы просьбу было видно, не раскрывая человека (22.12.2026)
        ask ? h('span', { class: 'anketa-person__note anketa-person__ask' }, `🔒 ${ask}`) : null),
      result ? h('span', { class: 'help__count' }, at('totals', { a: result.totals.together, b: result.totals.tryIt, c: result.totals.talk })) : null),
    h('div', { class: 'help__folder-body' },
      move || null,
      intim || null,
      result ? resultView(result, name) : h('p', { class: 'faint' }, wait),
      onHide ? h('button', { type: 'button', class: 'link-btn anketa-hide', onclick: onHide }, at('hide')) : null));
  node.open = openPeople.has(id);
  node.addEventListener('toggle', () => (node.open ? openPeople.add(id) : openPeople.delete(id)));
  return node;
}

/** Открыть мой интим именно этому человеку (он попросил) или закрыть снова. Общий показ по ссылке включён — кнопки нет:
    и так видно всем (галочка в анкете). */
function intimButton(g, ctx) {
  if (data.shareIntim() || (!g.askIntim && !g.intimOpen)) return null;
  const open = !g.intimOpen;
  return h('button', {
    type: 'button', class: `btn ${open ? 'btn--gold' : 'btn--ghost'} anketa-intim-for`,
    onclick: async () => {
      try {
        await data.intimFor(g.id, open);
        results = { ...results, guests: results.guests.map((x) => (x.id === g.id ? { ...x, intimOpen: open, askIntim: false } : x)) };
        toast({ title: at(open ? 'intimOpened' : 'intimClosed', { name: g.name }) });
        ctx.rerender();
      } catch {
        toast({ title: at('offline') });
      }
    },
  }, at(open ? 'intimOpenFor' : 'intimCloseFor', { gender: g.gender }));
}

/** «Раздел: [Другие ▾]» — перенести человека в пару, друзья, бизнес, родные, дети, другие. */
function moveSelect(g, ctx) {
  const sel = h('select', {
    class: 'input select__control', 'aria-label': at('moveTo'),
    onchange: async () => {
      const grp = sel.value;
      try {
        await data.group(g.id, grp);
        results = { ...results, guests: results.guests.map((x) => (x.id === g.id ? { ...x, group: grp } : x)) };
        toast({ title: at('moved', { group: at(`grp.${grp}`) }) });
        ctx.rerender();
      } catch {
        sel.value = g.group || 'other';
        toast({ title: at('offline') });
      }
    },
  }, ...data.GROUPS.map((k) => h('option', { value: k, selected: k === (g.group || 'other') }, at(`grp.${k}`))));
  return h('label', { class: 'anketa-move' }, h('span', { class: 'caps anketa-move__cap' }, at('moveTo')),
    h('div', { class: 'select' }, sel, svg(icons.chevronRight, 'select__chevron')));
}

function resultsCard(ctx) {
  const body = [];
  if (!results) body.push(h('p', { class: 'faint' }, '…'));
  else if (results.error) body.push(h('p', { class: 'faint' }, at('offline')));
  else {
    if (!results.mine) body.push(h('p', { class: 'faint' }, at('resultsMineFirst')));
    // По разделам: пара (связанная пара — всегда здесь), знакомства, другие (владелец 01.12.2026)
    const by = Object.fromEntries(data.GROUPS.map((k) => [k, []]));
    if (results.pair) {
      by.partner.push(personResult({
        id: 'pair', name: results.pair.name, tag: at('pairTag'), result: results.pair.result,
        wait: results.pair.filled ? at('resultsMineFirst') : at('pairWait', { name: results.pair.name }),
      }));
    }
    for (const g of results.guests) {
      (by[g.group] || by.other).push(personResult({
        id: g.id, name: g.name, note: g.joined ? at('joinedNote', { gender: g.gender }) : null, result: g.result, wait: at('resultsMineFirst'),
        ask: g.askIntim ? at('askNote') : null,
        move: moveSelect(g, ctx),
        intim: intimButton(g, ctx),
        onHide: async () => {
          if (!confirm(at('hideAsk', { name: g.name }))) return;
          try { await data.hide(g.id); results = { ...results, guests: results.guests.filter((x) => x.id !== g.id) }; ctx.rerender(); } catch { toast({ title: at('offline') }); }
        },
      }));
    }
    for (const k of data.GROUPS) {
      if (!by[k].length) continue;
      body.push(h('h3', { class: 'caps anketa-group' }, at(`grp.${k}`), h('span', { class: 'anketa-group__n' }, String(by[k].length))), ...by[k]);
    }
    if (!results.pair && !results.guests.length) body.push(h('p', { class: 'faint' }, at('resultsNone')));
  }
  return h('section', { class: 'card anketa-results', id: 'anketa-results' },
    h('h2', { class: 'card__title' }, at('resultsTitle')),
    h('p', { class: 'card__text' }, at('resultsLead')),
    ...body);
}

export function render(view, ctx) {
  const form = data.formOf(ctx.lang);
  if (!form) {
    add(view, h('h1', { class: 'screen-title' }, at('title')), h('p', { class: 'card__text' }, t('help.waiting')));
    return;
  }
  // Раз в заход на экран: свериться с сервером и обновить итоги
  if (Date.now() - pulledAt > 30000) {
    pulledAt = Date.now();
    data.pull().then((changed) => { if (changed) ctx.rerender(); }).catch(() => {}).finally(() => load(ctx));
  }
  add(view,
    h('h1', { class: 'screen-title' }, form.title),
    h('p', { class: 'help__intro' }, form.lead),
    h('section', { class: 'card anketa-send' },
      h('h2', { class: 'card__title' }, at('sendTitle')),
      h('p', { class: 'card__text' }, at('sendLead')),
      h('p', { class: 'card__text anketa-send__who' }, at('sendWho', { part: form.part })), // только противоположному полу (01.12.2026)
      h('div', { class: 'card__actions' },
        h('button', { type: 'button', class: 'btn btn--gold', onclick: share }, at('sendBtn')),
        h('button', { type: 'button', class: 'btn btn--ghost', onclick: copy }, at('copyBtn')))),
    resultsCard(ctx),
    formView(form, {
      skip: ['birth'], // данные рождения — в настройках «Про меня» (владелец 26.11.2026: «нелогично, где её вводить»)
      get: data.get,
      set: data.set,
      open,
      /* Карта желаний — прямо здесь (владелец 26.11.2026: «в анкете — только анкета, никуда не переводить»). Отметки те
         же, что в разделе «Интим 18⁺»: одна карта, отмечено здесь — видно и там */
      intim: {
        inline: true,
        marks: myMarks,
        setMark: (key, mark) => {
          const cur = myMarks()[keyOf(key)];
          if (mark === undefined) { if (cur) setMark(key, cur); } // то же ещё раз — снять
          else if (cur !== mark) setMark(key, mark);
        },
        // Свои пункты — те же, что в «Карте желаний» (владелец 08.12.2026: «возможность добавлять свои пункты»)
        own: ownList,
        addOwn,
        removeOwn: async (w) => { if (await ask({ title: at('intimRemoveAsk', { text: w.text }), yes: at('intimRemove') })) removeOwn(w.id); },
        share: { get: data.shareIntim, set: data.setShareIntim },
      },
      // Подсказки города рождения — с сервера (planner src/geo/)
      geo: async (q) => (await request(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${ctx.lang}`)).places || [],
      lang: ctx.lang,
      save: async () => {
        try { await data.send(true); toast({ title: at('saved') }); } catch { toast({ title: at('savedLocal') }); }
      },
    }),
  );
  if (location.hash.includes('?result')) requestAnimationFrame(() => view.querySelector('#anketa-results')?.scrollIntoView({ block: 'start' }));
}
