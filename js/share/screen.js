import { h, svg, add } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { toast } from '../ui/toast.js';
import * as router from '../core/router.js';
import * as people from '../charts/people.js';
import { at } from '../anketa/texts.js';
import * as data from './data.js';
import * as anketaData from '../anketa/data.js';
import { formView } from '../anketa/form.js';
import { request } from '../account/session.js';
import { st } from './texts.js';

/* ЭКРАН «КАРТЫ РОЖДЕНИЯ И ЯЗЫКИ ЛЮБВИ». Два разных экрана, по двум плашкам «Анкет» (владелец 06.12.2026: «в двух плашках
   одно и то же, а анкеты нет»):
     #/about          — сама анкета: «Отправить анкету» ссылкой и «Моя анкета» (данные рождения как в «Про меня» +
                        «Пять языков любви» о себе);
     #/about?result   — только ответы по разделам с переносом и «Убрать из списка».
   У человека в ответах — данные рождения и языки любви; «Открыть карты рождения» кладёт его в «Карты
   рождения» в тот же раздел — там приложение само считает Пифагора, Матрицу Ладини и Human Design. */

let results = null; // последний ответ сервера — без мигания при перерисовке
let loading = false;
let pulledAt = 0;
let mineAt = 0;
const openPeople = new Set();
const openMine = new Set(['birth']); // «Моя анкета»: данные рождения раскрыты

const isResult = () => location.hash.includes('?result');

async function share() {
  try {
    const url = await data.link();
    const text = st('shareText', { url });
    if (navigator.share) {
      try { await navigator.share({ title: st('title'), text, url }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    }
    await navigator.clipboard?.writeText(url);
    toast({ title: st('copied'), text: url });
  } catch {
    toast({ title: st('offline') });
  }
}

async function copy() {
  try {
    const url = await data.link();
    await navigator.clipboard?.writeText(url);
    toast({ title: st('copied'), text: url });
  } catch {
    toast({ title: st('offline') });
  }
}

function load(ctx) {
  if (loading) return;
  loading = true;
  data.answers()
    .then((list) => { results = list; })
    .catch(() => { results = results || { error: true }; })
    .finally(() => { loading = false; ctx.rerender(); });
}

/** «Главный — Качественное время 45% · второй — Слова поддержки 30%» и все пять языков. */
function loveView(love) {
  if (!love?.ranking?.length) return h('p', { class: 'faint' }, st('loveWait'));
  const names = at('love');
  const row = (r) => `${names[r.kind] || r.kind} ${r.pct}%`;
  return h('div', { class: 'share-love' },
    h('p', { class: 'caps share-cap' }, st('loveTitle')),
    h('p', { class: 'card__text' }, h('b', {}, st('loveMain', { a: row(love.ranking[0]), b: row(love.ranking[1]) }))),
    h('p', { class: 'faint' }, love.ranking.map(row).join(' · ')));
}

/** В «Карты рождения» — в тот же раздел; уже там — просто открыть. */
function openCharts(a) {
  const had = people.list().find((p) => p.shareId === a.id);
  if (!had) {
    people.add({ name: a.name, role: a.group || 'other', date: a.data.birth.date, time: a.data.birth.time, city: a.data.birth.city, shareId: a.id });
    toast({ title: st('chartsAdded', { group: st(`grp.${a.group || 'other'}`) }) });
  }
  router.go('charts');
}

function moveSelect(a, ctx) {
  const sel = h('select', {
    class: 'input select__control', 'aria-label': st('moveTo'),
    onchange: async () => {
      const grp = sel.value;
      try {
        await data.group(a.id, grp);
        results = results.map((x) => (x.id === a.id ? { ...x, group: grp } : x));
        toast({ title: st('moved', { group: st(`grp.${grp}`) }) });
        ctx.rerender();
      } catch {
        sel.value = a.group || 'other';
        toast({ title: st('offline') });
      }
    },
  }, ...data.GROUPS.map((k) => h('option', { value: k, selected: k === (a.group || 'other') }, st(`grp.${k}`))));
  return h('label', { class: 'anketa-move' }, h('span', { class: 'caps anketa-move__cap' }, st('moveTo')),
    h('div', { class: 'select' }, sel, svg(icons.chevronRight, 'select__chevron')));
}

function personView(a, ctx) {
  const b = a.data?.birth || {};
  const node = h('details', { class: 'help__folder anketa-person' },
    h('summary', { class: 'help__folder-summary' },
      h('span', { class: 'help__folder-title' }, a.name,
        a.joined ? h('span', { class: 'anketa-person__note' }, st('joinedNote', { gender: a.gender })) : null)),
    h('div', { class: 'help__folder-body' },
      moveSelect(a, ctx),
      h('p', { class: 'caps share-cap' }, st('birth')),
      h('p', { class: 'card__text' }, people.dataLine({ name: null, ...b }, st('noDate'))),
      loveView(a.data?.love),
      h('button', { type: 'button', class: 'btn btn--ghost btn--block share-open', onclick: () => openCharts(a) }, st('openCharts')),
      h('button', {
        type: 'button', class: 'link-btn anketa-hide',
        onclick: async () => {
          if (!confirm(st('hideAsk', { name: a.name }))) return;
          try { await data.hide(a.id); results = results.filter((x) => x.id !== a.id); ctx.rerender(); } catch { toast({ title: st('offline') }); }
        },
      }, st('hide'))));
  node.open = openPeople.has(a.id);
  node.addEventListener('toggle', () => (node.open ? openPeople.add(a.id) : openPeople.delete(a.id)));
  return node;
}

function answersCard(ctx) {
  const body = [];
  if (!results) body.push(h('p', { class: 'faint' }, '…'));
  else if (results.error) body.push(h('p', { class: 'faint' }, st('offline')));
  else if (!results.length) body.push(h('p', { class: 'faint' }, st('answersNone')));
  else {
    for (const k of data.GROUPS) {
      const here = results.filter((a) => (data.GROUPS.includes(a.group) ? a.group : 'other') === k);
      if (!here.length) continue;
      body.push(h('h3', { class: 'caps anketa-group' }, st(`grp.${k}`), h('span', { class: 'anketa-group__n' }, String(here.length))),
        ...here.map((a) => personView(a, ctx)));
    }
  }
  return h('section', { class: 'card anketa-results', id: 'share-results' },
    h('p', { class: 'card__text' }, st('answersLead')),
    ...body);
}

/** «Моя анкета» — то, что заполняет гость: данные рождения (те же поля и хранилище, что в «Про меня») и языки любви о себе. */
function mineCard(ctx) {
  const form = anketaData.formOf(ctx.lang);
  return h('section', { class: 'card anketa-mine' },
    h('h2', { class: 'card__title' }, st('myTitle')),
    h('p', { class: 'card__text' }, st('myLead')),
    form ? formView(form, {
      only: ['birth'], get: anketaData.get, set: anketaData.set, open: openMine, lang: ctx.lang,
      geo: async (q) => (await request(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${ctx.lang}`)).places || [],
      save: async () => { try { await anketaData.send(true); } catch { /* без сети — уйдёт позже */ } },
    }) : null,
    h('a', { class: 'btn btn--ghost btn--block', href: '#/love' }, st('myQuiz')));
}

export function render(view, ctx) {
  // «Моя анкета»: данные рождения — с сервера, раз в заход
  if (!isResult() && Date.now() - mineAt > 30000) {
    mineAt = Date.now();
    anketaData.pull().then((changed) => { if (changed) ctx.rerender(); }).catch(() => {});
  }
  // Раз в заход на экран — свериться с сервером
  if (isResult() && Date.now() - pulledAt > 30000) {
    pulledAt = Date.now();
    load(ctx);
  }
  if (isResult()) {
    add(view, h('h1', { class: 'screen-title' }, st('answersTitle')), answersCard(ctx));
    return;
  }
  add(view,
    h('h1', { class: 'screen-title' }, st('title')),
    h('p', { class: 'help__intro' }, st('lead')),
    h('section', { class: 'card anketa-send' },
      h('h2', { class: 'card__title' }, st('sendTitle')),
      h('p', { class: 'card__text' }, st('sendLead')),
      h('div', { class: 'card__actions' },
        h('button', { type: 'button', class: 'btn btn--gold', onclick: share }, st('sendBtn')),
        h('button', { type: 'button', class: 'btn btn--ghost', onclick: copy }, st('copyBtn')))),
    mineCard(ctx),
    h('a', { class: 'btn btn--ghost btn--block share-to-answers', href: '#/about?result' }, st('toAnswers')));
}
