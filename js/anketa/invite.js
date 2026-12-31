import { h } from '../core/dom.js';
import { read, writeQuiet, remove } from '../core/store.js';
import { current, request } from '../account/session.js';
import { toast } from '../ui/toast.js';
import * as data from './data.js';
import { at } from './texts.js';
import { consentLine } from './live.js';
import { KEY, keep as keepLink, tokenFrom } from './invite-link.js';

export * from './live.js'; // отметки «совпало» — вместе с этой частью (js/later/)

/* МНЕ ПРИСЛАЛИ ССЫЛКУ НА АНКЕТУ, А Я УЖЕ УЧАСТНИК (владелец 28.12.2026: «если он уже заполнил анкету, они просто должны
   соединиться и показать результат»). Ссылка одна для всех — anketa.html#<ссылка>; со страницы гостя участник переходит
   сюда: #/anketa?from=<ссылка>. Ссылка ждёт на телефоне (ключ anketa-invite), пока он войдёт и заполнит анкету, но не
   дольше двух недель (invite-link.js — то, что нужно до входа; эта часть грузится с экраном анкеты, js/later/). Приложение на телефоне ссылки из мессенджера открывает в браузере — поэтому её можно и вставить.

   Согласие: свои ответы уже есть — кнопка «Хорошо»; анкета пуста — первый ответ. До него отправитель не узнаёт ничего, и здесь
   видно только его имя. Что видно после — planner gsl/anketa/ties.js. */

const KEEP_MS = 14 * 24 * 60 * 60 * 1000;
const HIDDEN = ['birth', 'exchange']; // этим человек не делится
const me = () => current()?.userId || null;

let info = null; // { token, from, state, id } — ответ сервера на эту ссылку
let asking = null;
const keep = (token) => { info = null; keepLink(token); };
export const drop = () => { info = null; remove(KEY); };

function pending() {
  const v = read(KEY, null);
  if (!v?.token) return null;
  // Старая или открыта другим человеком на этом телефоне — забыть
  if (Date.now() - (v.at || 0) > KEEP_MS || (v.owner && me() && v.owner !== me())) { drop(); return null; }
  if (!v.owner && me()) writeQuiet(KEY, { ...v, owner: me() });
  return v.token;
}

function ask(token) {
  if (asking === token) return;
  asking = token;
  const who = me();
  // Сначала свои ответы: на новом телефоне они ещё на сервере
  data.pull().catch(() => {}).then(() => request(`/api/gsl/anketa/invite/${token}`))
    .then((r) => { if (who === me()) info = { token, ...r }; })
    .catch((e) => { info = { token, state: e?.status === 404 ? 'lost' : 'offline' }; })
    .finally(() => { asking = null; paintHere(); });
}

/** Сколько ответов главной анкеты есть у меня. */
const mine = () => Object.keys(data.payload().answers).filter((k) => !HIDDEN.includes(k.split('.')[0])).length;

/* Отвечал(а) по этой ссылке гостем в этом же браузере — запись гостя станет этой связью, а ответы перейдут в кабинет */
function guestOf(token) {
  try { const g = JSON.parse(localStorage.getItem(`gsl-anketa-guest:${token}`)); return g?.id && g.secret ? g : null; } catch { return null; }
}

let sharing = false;
async function share(ctx) {
  if (sharing || info?.state !== 'open') return;
  sharing = true;
  const { token } = info;
  writeQuiet(KEY, { ...read(KEY, {}), yes: true }); // согласие дано; связи нет — соединится, когда появится
  try {
    const guest = guestOf(token);
    if (guest) await data.fromCopy({ answers: guest.answers });
    await data.send(true);
    const r = await request(`/api/gsl/anketa/invite/${token}`, { body: guest ? { guest: { id: guest.id, secret: guest.secret } } : {} });
    if (info?.token !== token) return;
    info = { ...info, ...r };
    if (r.state === 'ready') toast({ title: at('invite.done', { name: r.from.name }) });
    ctx.onShared?.();
  } catch {
    toast({ title: at('offline') });
  } finally {
    sharing = false;
    paintHere();
  }
}

let paintHere = () => {};

/** Карточка вверху экрана анкеты; ссылки нет — null. { node, waiting, answered } — waiting: ждём первый ответ (строка согласия стоит и над самой
    анкетой); answered звать после каждого своего ответа: у кого
    анкета была пуста, для того первый ответ и есть согласие (владелец 28.12.2026), отдельной кнопки нет. */
export function inviteView(ctx) {
  const token = pending();
  if (!token || !me()) return null;
  const node = h('div', { class: 'anketa-invite-host' });
  let empty = null; // анкета пуста на момент, когда ссылка открылась
  paintHere = () => { empty = null; node.replaceChildren(...(pending() === token ? [draw()] : [])); ctx.onPaint?.(); };
  const close = () => { drop(); empty = null; node.replaceChildren(); ctx.onPaint?.(); };

  function draw() {
    if (info?.token !== token) { ask(token); return h('section', { class: 'card anketa-invite' }, h('p', { class: 'faint' }, '…')); }
    const name = info.from?.name || '';
    const later = (key = 'invite.later') => h('button', { type: 'button', class: 'btn btn--ghost', onclick: close }, at(key));
    const card = (text, ...actions) => h('section', { class: 'card anketa-invite', id: 'anketa-invite' },
      h('h2', { class: 'card__title' }, at(name ? 'invite.title' : 'invite.titlePlain', { name })), ...text, h('div', { class: 'card__actions' }, ...actions));
    const p = (key, vars = { name }) => h('p', { class: 'card__text' }, at(key, vars));
    if (info.state === 'open') {
      const n = mine();
      const bring = Boolean(guestOf(token));
      empty = !n && !bring;
      const calm = h('p', { class: 'faint' }, at('invite.private'), ' ', at('invite.close'));
      if (empty) return card([consentLine(), p('invite.fill'), calm], later());
      if (read(KEY, {})?.yes && !sharing) { share(ctx); return h('section', { class: 'card anketa-invite' }, h('p', { class: 'faint' }, '…')); }
      const yes = h('button', { type: 'button', class: 'btn btn--gold', onclick: () => { yes.disabled = true; share(ctx); } }, at('invite.yes'));
      return card([n ? p('invite.have', { n }) : p('invite.bring'), consentLine(false), calm], yes, later());
    }
    const open = () => h('a', { class: 'btn btn--gold', href: `#/anketa?result=${info.id}`, onclick: close }, at('invite.open'));
    const again = () => h('button', { type: 'button', class: 'btn btn--gold', onclick: () => { info = null; paintHere(); } }, at('invite.again'));
    const say = { ready: 'invite.ready', pair: 'invite.pair', own: 'invite.own', closed: 'invite.closed', same_gender: 'guestSameGender', lost: 'guestNotFound', offline: 'offline' }[info.state];
    const first = { ready: open, pair: open, offline: again }[info.state];
    return card([p(say)], ...(first ? [first()] : []), later('invite.ok'));
  }
  paintHere();
  return { node, waiting: () => empty === true && pending() === token, answered: () => { if (empty && info?.token === token && info.state === 'open' && mine()) { empty = null; share(ctx); } } };
}

/** «Мне прислали ссылку»: вставить её — для приложения на телефоне, где ссылка открылась в браузере. */
export function pasteBox(ctx) {
  const input = h('input', { class: 'input', type: 'text', inputmode: 'url', autocomplete: 'off', maxlength: '400', 'aria-label': at('invite.paste'), placeholder: at('invite.pastePh') });
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const go = () => {
    const token = tokenFrom(input.value);
    if (!token) { err.textContent = at('invite.bad'); return; }
    keep(token);
    ctx.rerender();
    requestAnimationFrame(() => document.querySelector('.anketa-invite')?.scrollIntoView({ block: 'start' }));
  };
  return h('details', { class: 'anketa-paste' }, h('summary', { class: 'link-btn' }, at('invite.paste')),
    h('p', { class: 'faint' }, at('invite.pasteLead')), input,
    h('button', { type: 'button', class: 'btn btn--ghost', onclick: go }, at('invite.pasteBtn')), err);
}
