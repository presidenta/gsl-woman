import { h } from '../core/dom.js';
import { read, writeQuiet, remove } from '../core/store.js';
import { current, request } from '../account/session.js';
import * as data from './data.js';
import { at } from './texts.js';
import * as inbox from './inbox.js';
import { KEY, keep as keepLink, tokenFrom } from './invite-link.js';

export * from './live.js'; // отметки «совпало» — вместе с этой частью (js/later/)
export { sendView, changed as sendChanged } from './send.js'; // «Кому отправить»

/* МНЕ ПРИСЛАЛИ АНКЕТУ — КАРТОЧКИ НА ЭКРАНЕ АНКЕТЫ (владелец 28.12.2026: «если он уже заполнил анкету, они просто должны
   соединиться и показать результат»; 02.01.2027: «человек только после согласия… разрешение обязательно»). Две дороги, одна
   карточка: пришла в приложение по имени (inbox.js) или ссылкой — #/anketa?from=<ссылка>, вставленная руками. Ссылка ждёт на
   телефоне (ключ anketa-invite), пока человек войдёт, но не дольше двух недель (invite-link.js — то, что нужно до входа; эта часть
   грузится с экраном анкеты, js/later/).

   Согласие — только кнопка «Соединить», и с пустой анкетой тоже: первый ответ согласием больше не считается. До неё видно лишь
   имя отправителя, а он не узнаёт ничего. Что видно после — planner gsl/anketa/ties.js. */

const KEEP_MS = 14 * 24 * 60 * 60 * 1000;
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

/* Отвечал(а) по этой ссылке гостем в этом же браузере — запись гостя станет этой связью, а ответы перейдут в кабинет */
function guestOf(token) {
  try { const g = JSON.parse(localStorage.getItem(`gsl-anketa-guest:${token}`)); return g?.id && g.secret ? g : null; } catch { return null; }
}

let paintHere = () => {};

/** Одна карточка на обе дороги. item — { token, from, id? }; id есть — приглашение пришло в приложение, его можно отклонить. */
function offerCard(item, ctx, done) {
  const { name } = item.from;
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const guest = guestOf(item.token);
  const yes = h('button', { type: 'button', class: 'btn btn--gold', onclick: async () => {
    yes.disabled = true;
    try {
      const r = await inbox.accept(item.token, guest);
      if (info?.token === item.token) info = { ...info, ...r };
      done();
      ctx.onShared?.();
      if (r.state === 'ready') inbox.goAfter(r, name);
    } catch { yes.disabled = false; err.textContent = at('offline'); }
  } }, at('invite.join'));
  const no = item.id
    ? h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => inbox.decline(item).catch(() => { err.textContent = at('offline'); }) }, at('invite.decline'))
    : h('button', { type: 'button', class: 'btn btn--ghost', onclick: done }, at('invite.later'));
  return h('section', { class: 'card anketa-invite' },
    h('h2', { class: 'card__title' }, at('invite.title', { name })),
    h('p', { class: 'card__text' }, h('b', {}, at('invite.rule', { name }))),
    h('p', { class: 'card__text' }, at(guest ? 'invite.bring' : inbox.answered() ? 'invite.have' : 'invite.empty')),
    h('p', { class: 'faint' }, at('invite.private'), ' ', at('invite.close')),
    h('div', { class: 'card__actions' }, yes, no), err);
}

/** Карточки вверху экрана анкеты; ничего не прислали — null. { node } */
export function inviteView(ctx) {
  if (!me()) return null;
  const node = h('div', { class: 'anketa-invite-host' });
  const close = () => { drop(); paintHere(); };
  paintHere = () => {
    const token = pending();
    node.replaceChildren(...[
      token ? draw(token) : null,
      ...inbox.incoming().filter((i) => i.token !== token).map((i) => offerCard(i, ctx, () => paintHere())),
    ].filter(Boolean));
  };

  function draw(token) {
    if (info?.token !== token) { ask(token); return h('section', { class: 'card anketa-invite' }, h('p', { class: 'faint' }, '…')); }
    const name = info.from?.name || '';
    if (info.state === 'open') return offerCard({ token, from: info.from, id: inbox.incoming().find((i) => i.token === token)?.id }, ctx, close);
    const open = () => h('a', { class: 'btn btn--gold', href: `#/anketa?result=${info.id}`, onclick: close }, at('invite.open'));
    const again = () => h('button', { type: 'button', class: 'btn btn--gold', onclick: () => { info = null; paintHere(); } }, at('invite.again'));
    const say = { ready: 'invite.ready', pair: 'invite.pair', own: 'invite.own', closed: 'invite.closed', same_gender: 'guestSameGender', lost: 'guestNotFound', offline: 'offline' }[info.state];
    const first = { ready: open, pair: open, offline: again }[info.state];
    return h('section', { class: 'card anketa-invite' },
      h('h2', { class: 'card__title' }, at(name ? 'invite.title' : 'invite.titlePlain', { name })), h('p', { class: 'card__text' }, at(say, { name })),
      h('div', { class: 'card__actions' }, first ? first() : null, h('button', { type: 'button', class: 'btn btn--ghost', onclick: close }, at('invite.ok'))));
  }
  paintHere();
  return { node };
}
/** Приглашения изменились, пока экран открыт. */
export const inboxChanged = () => paintHere();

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
