import { h } from '../core/dom.js';
import { fromServer, read, untracked, write, writeQuiet } from '../core/store.js';
import { current, request } from '../account/session.js';
import { toast } from '../ui/toast.js';
import { ask } from '../ui/ask.js';
import * as data from './data.js';
import { at } from './texts.js';
import './texts-send.js';

/* МНЕ ПРИСЛАЛИ АНКЕТУ — ВНУТРИ ПРИЛОЖЕНИЯ (владелец 02.01.2027: «как соединиться в друзья»; «разрешение человека обязательно»).
   Сервер — planner gsl/anketa/inbox.js. Узнаём сразу: живой канал (js/live/), пуш, возвращение в приложение. Новое приглашение —
   окно поверх любого экрана, один раз; «Позже» — остаётся в новостях (колокольчик) и карточкой на экране анкеты.
   Внутри приглашения та же ссылка отправителя, что уходит в мессенджер, поэтому согласие одно — accept(). */

const SEEN = 'anketa-inbox-seen'; // о каких приглашениях окно уже спрашивало
const HIDDEN = ['birth', 'exchange']; // этим человек не делится

const KEY = 'anketa-inbox';
const EMPTY = { in: [], out: [], find: true };
let asking = null;
const fns = new Set();
/** Позвать, когда приглашения изменились: экран анкеты. */
export const onChange = (fn) => { fns.add(fn); };
const me = () => current()?.userId || null;
const stored = () => { const v = read(KEY, null); return v?.who && v.who === me() ? v : EMPTY; };
// Экран анкеты обновляет карточки сам (onChange) и целиком из-за приглашений не перерисовывается: человек в нём пишет
const mine = () => untracked(stored);

export const incoming = () => mine().in;
export const outgoing = () => mine().out;
export const findable = () => mine().find;
/** Для колокольчика: живой блок шапки обновится сам, когда приглашения изменятся. */
export const waiting = () => stored().in;

function put(next) {
  const was = JSON.stringify(mine());
  const value = { who: me(), in: next.in, out: next.out, find: next.find };
  if (JSON.stringify(value) === was) return;
  fromServer(() => write(KEY, value));
  fns.forEach((fn) => fn());
}

/** Спросить сервер. Нет сети — остаётся прежнее. */
export function refresh() {
  const who = me();
  if (!who) return Promise.resolve();
  asking ??= request('/api/gsl/anketa/inbox')
    .then((r) => { if (who === me() && r?.in) { put(r); offer(); } }).catch(() => {}).finally(() => { asking = null; });
  return asking;
}

/** Сколько ответов главной анкеты есть у меня. */
export const answered = () => Object.keys(data.payload().answers).filter((k) => !HIDDEN.includes(k.split('.')[0])).length;

/** «Соединить» — согласие. Сначала свои ответы на сервер, потом связь. guest — ответы, данные раньше гостем в этом браузере. */
export async function accept(token, guest = null) {
  await data.pull().catch(() => {});
  if (guest) await data.fromCopy({ answers: guest.answers });
  await data.send(true);
  const r = await request(`/api/gsl/anketa/invite/${token}`, { body: guest ? { guest: { id: guest.id, secret: guest.secret } } : {} });
  put({ ...mine(), in: mine().in.filter((i) => i.token !== token) });
  return r;
}

/** Отклонить — с вопросом: отправитель потом сам повторить не сможет. */
export async function decline(item) {
  if (!await ask({ title: at('invite.declineAsk'), text: at('invite.declineText', { name: item.from.name }), yes: at('invite.decline') })) return false;
  await request(`/api/gsl/anketa/inbox/${item.id}`, { body: { act: 'decline' } });
  put({ ...mine(), in: mine().in.filter((i) => i.id !== item.id) });
  toast({ title: at('invite.declined') });
  return true;
}
export async function withdraw(item) {
  await request(`/api/gsl/anketa/inbox/${item.id}`, { body: { act: 'withdraw' } });
  put({ ...mine(), out: mine().out.filter((i) => i.id !== item.id) });
}
export async function setFindable(on) {
  await request('/api/gsl/anketa/findable', { body: { on } });
  put({ ...mine(), find: on });
}
export const find = (q) => request('/api/gsl/anketa/find', { body: { q } });
export async function send(no) {
  await data.send().catch(() => {}); // итог считается по моим ответам — пусть они будут на сервере
  const r = await request('/api/gsl/anketa/send', { body: { no } });
  await refresh();
  return r;
}

/** После «Соединить»: есть свои ответы — к итогу, нет — к вопросам. */
export function goAfter(r, name) {
  const some = answered();
  toast({ title: at('invite.joined', { name }), text: some ? '' : at('invite.joinedEmpty') });
  location.hash = some && r.id ? `#/anketa?result=${r.id}` : '#/anketa';
}

/* ── Окно поверх экрана ───────────────────────────────────────────────────────────────────────────────── */

let free = () => false; // можно ли сейчас показать окно (main.js): приложение открыто, не первый вход, не сам экран анкеты
let node = null;
const close = () => { node?.remove(); node = null; };

let waitFree = null;
function offer() {
  clearTimeout(waitFree);
  if (node || !globalThis.document) return;
  const seen = read(SEEN, []);
  const item = incoming().find((i) => !seen.includes(`${i.id}:${i.at}`));
  if (!item) return;
  // Приложение ещё открывается или на экране другое окно — подождать, а не потерять
  if (!free()) { waitFree = setTimeout(offer, 1500); return; }
  writeQuiet(SEEN, [`${item.id}:${item.at}`, ...seen].slice(0, 50));
  const { name } = item.from;
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const yes = h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: async () => {
    yes.disabled = true;
    try { const r = await accept(item.token); close(); goAfter(r, name); } catch { yes.disabled = false; err.textContent = at('offline'); }
  } }, at('invite.join'));
  const later = h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: close }, at('invite.later'));
  const no = h('button', { type: 'button', class: 'link-btn', onclick: () => decline(item).then((done) => done && close()).catch(() => { err.textContent = at('offline'); }) }, at('invite.decline'));
  node = h('div', { class: 'ask-backdrop is-open anketa-offer' }, h('section', { class: 'ask', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'anketa-offer' },
    h('h2', { class: 'ask__title', id: 'anketa-offer' }, at('invite.title', { name })),
    h('p', { class: 'ask__text' }, at('invite.rule', { name })),
    h('p', { class: 'ask__text' }, at(answered() ? 'invite.have' : 'invite.empty')),
    h('div', { class: 'ask__actions' }, yes, later), no, err));
  document.body.append(node);
  yes.focus();
}

/** Стыковка (main.js): сверяться при входе и возвращении; canShow — можно ли показать окно. */
export function start(canShow) {
  free = canShow;
  refresh();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
}
