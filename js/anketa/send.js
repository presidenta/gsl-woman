import { h } from '../core/dom.js';
import { segmented, switchRow } from '../ui/controls.js';
import { toast } from '../ui/toast.js';
import { at } from './texts.js';
import * as inbox from './inbox.js';

/* «КОМУ ОТПРАВИТЬ» (владелец 02.01.2027: «чтобы был выбор — отправить внутри проекта просто по имени человека… отправить
   участнику проекта или внешнюю ссылку скопировать»). Участнику — по имени целиком или номеру кабинета: список людей не
   показывается. По ссылке — прежние две кнопки (share, copy приходят с экрана). */

let tab = 'member';
let typed = '';
let out = null; // ответ поиска: экран перерисовался (пришли итоги) — найденное остаётся на месте
globalThis.addEventListener?.('hashchange', () => { out = null; });

function memberPart(ctx) {
  const input = h('input', { class: 'input', type: 'text', value: typed, maxlength: '80', autocomplete: 'off', autocapitalize: 'words', placeholder: at('send.ph'), 'aria-label': at('send.ph') });
  input.addEventListener('input', () => { typed = input.value; });
  out ??= h('div', { class: 'anketa-found', role: 'status' });
  const say = (key, vars) => out.replaceChildren(h('p', { class: 'faint' }, at(key, vars)));
  const failed = (e) => say(e?.status === 429 ? 'send.busy' : 'offline');
  const btn = h('button', { type: 'submit', class: 'btn btn--gold' }, at('send.find'));

  const person = (p) => {
    const go = h('button', { type: 'button', class: 'btn btn--gold btn--small', onclick: async () => {
      go.disabled = true;
      try {
        const r = await inbox.send(p.no);
        const key = { sent: 'send.sent', ready: 'send.ready', pair: 'send.ready', limit: 'send.limit', closed: 'send.closed' }[r.state] || 'send.closed';
        if (r.state === 'sent') { typed = ''; input.value = ''; toast({ title: at(key, { name: p.name }) }); }
        say(key, { name: p.name });
        if (r.state === 'ready') ctx.onShared?.();
      } catch (e) { go.disabled = false; if (e?.status === 404) say('send.none'); else failed(e); }
    } }, at('send.go'));
    return h('div', { class: 'anketa-found__row' }, h('span', { class: 'anketa-found__who' }, h('b', {}, p.name), h('span', { class: 'faint' }, ` № ${p.no}`)), go);
  };
  const form = h('form', { class: 'anketa-find', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    btn.disabled = true;
    try {
      const r = await inbox.find(input.value.trim());
      if (r.many) say('send.many');
      else if (!r.people.length) say('send.none');
      else out.replaceChildren(...r.people.map(person), h('p', { class: 'faint' }, at('send.rule')));
    } catch (err) { failed(err); }
    btn.disabled = false;
  } }, input, btn);

  const wait = inbox.outgoing();
  return [
    h('p', { class: 'card__text' }, at('send.memberLead')), form, out,
    wait.length ? h('div', { class: 'anketa-sent' }, h('p', { class: 'caps' }, at('send.list')),
      ...wait.map((i) => h('div', { class: 'anketa-found__row' }, h('span', { class: 'anketa-found__who' }, h('b', {}, i.name), h('span', { class: 'faint' }, ` № ${i.no}`)),
        h('button', { type: 'button', class: 'link-btn', onclick: () => inbox.withdraw(i).catch(failed) }, at('send.back'))))) : null,
    switchRow({ title: at('send.findable'), hint: at('send.findableHint'), checked: inbox.findable(), onChange: (on) => inbox.setFindable(on).catch(() => { failed(); repaint(); }) }),
  ];
}

function linkPart({ share, copy }) {
  return [
    h('p', { class: 'card__text' }, at('send.linkLead')),
    h('div', { class: 'card__actions' },
      h('button', { type: 'button', class: 'btn btn--gold', onclick: share }, at('sendBtn')),
      h('button', { type: 'button', class: 'btn btn--ghost', onclick: copy }, at('copyBtn'))),
    h('p', { class: 'faint' }, at('send.rule')),
  ];
}

let repaint = () => {};
/** Список отправленных изменился — обновить на месте; человек пишет имя — не мешаем. */
export const changed = () => { if (!document.activeElement?.closest?.('.anketa-find')) repaint(); };

export function sendView(ctx) {
  const body = h('div', { class: 'anketa-send__body' });
  repaint = () => { if (body.isConnected || !body.childNodes.length) body.replaceChildren(...(tab === 'link' ? linkPart(ctx) : memberPart(ctx)).filter(Boolean)); };
  repaint();
  return h('div', {}, segmented({ label: at('send.to'), value: tab, options: [{ value: 'member', label: at('send.member') }, { value: 'link', label: at('send.link') }], onChange: (v) => { tab = v; repaint(); } }), body);
}
