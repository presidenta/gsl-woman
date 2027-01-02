import { h } from '../core/dom.js';
import { API_BASE } from '../config.js';
import { formView } from './form.js';
import { resultView } from './result.js';
import { at } from './texts.js';
import { liveBar, paintLive } from './live.js';
import { createSender } from './sender.js';
import './texts-send.js';

/* ПРИСЛАННАЯ АНКЕТА — В СВОЁМ КАБИНЕТЕ, НА СТРАНИЦЕ ПО ССЫЛКЕ (владелец 02.01.2027: «там задаётся вопрос: а вы уже в проекте?..
   если да, то войдите в проект, если нет — зарегистрируйтесь… и объединяется уже в одну анкету внутри проекта»).

   Ссылка открывается где угодно — в Telegram, в чужом браузере, — поэтому всё происходит здесь, само приложение не грузится:
   вошёл → «Соединить» → вопросы или сразу итог. Ответы — те же, что в приложении (/api/gsl/anketa), гостей больше нет.
   GSL для этого не нужен: у нового человека его ещё нет (planner access/apps.js → ANKETA).

   Вход лежит там же, где его держит приложение (ключ account): в этом же браузере GSL откроется уже вошедшим. Анкета приложения
   (ключ anketa) тоже на месте: неотправленное с неё берём, отправленное ей возвращаем — иначе её следующая правка стёрла бы
   ответы, данные здесь. */

const PFX = 'gsl-woman:';
const get = (k) => { try { return JSON.parse(localStorage.getItem(PFX + k)); } catch { return null; } };
const put = (k, v) => { try { if (v === null) localStorage.removeItem(PFX + k); else localStorage.setItem(PFX + k, JSON.stringify(v)); } catch { /* приватное окно — до закрытия страницы */ } };
/** Кабинет игры: регистрация и вход, которых здесь нет (через Telegram, новый пароль). */
export const GAME = /^(localhost|127\.0\.0\.1)$/.test(globalThis.location?.hostname || '') ? 'http://game.localhost:8570' : 'https://game.coreviaflow.com';

let session = null;
export const account = () => { session ??= get('account'); return session?.token ? session : null; };

export async function request(path, body, token = account()?.token) {
  const res = await fetch(API_BASE + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error || 'other'), { status: res.status });
  return data;
}

async function enter(s) {
  const me = await request('/api/me?app=anketa', undefined, s.token);
  session = { token: s.token, userId: s.userId, displayName: me.displayName || '', accountNo: me.accountNo || null, role: me.role || 'member', gender: me.gender ?? null };
  put('account', session);
}
export const login = async (name, password) => enter(await request('/api/session/login', { login: name, password, app: 'anketa' }, null));
export const redeem = async (code) => enter(await request('/api/anketa-pass', { code }, null));
/** Вход здесь больше не действует: спросить заново. Запись приложения не трогаем — оно разберётся само. */
export const forget = () => { session = {}; };

const HIDDEN = ['birth', 'exchange'];
const countOf = (answers) => Object.keys(answers).filter((k) => !HIDDEN.includes(k.split('.')[0])).length;
const first = (name) => String(name || '').trim().split(/\s+/)[0];

/** page — куда рисовать; top() — шапка страницы (язык); info — { from, forms }; guest — ответы, данные раньше гостем в этом
    браузере: { id?, secret?, answers }; onMoved() — они перешли в кабинет; onOut() — вход не действует. */
export async function openMember({ page, token, lang, top, info, guest = null, onMoved, onOut, onOwn }) {
  const open = new Set();
  let inv;
  let own = {}; // мои ответы
  let g = null; // человек в итогах
  let gslOpen = false;
  let mode = null; // form | result
  let sender = null;
  let form = null;
  const say = (...nodes) => page.replaceChildren(...top(), ...nodes.filter(Boolean));
  const offline = () => say(h('section', { class: 'card anketa-member' }, h('p', { class: 'card__text' }, at('offline')),
    h('button', { type: 'button', class: 'btn btn--gold', onclick: load }, at('invite.again'))));
  const who = () => h('p', { class: 'faint anketa-me' }, at('in.as', { name: account()?.displayName || '', no: account()?.accountNo || '—' }), ' ',
    h('button', { type: 'button', class: 'link-btn', onclick: async () => { await request('/api/session/logout', {}).catch(() => {}); put('account', null); forget(); onOut(); } }, at('in.other')));
  const failed = (e) => { if (e?.status === 401) { forget(); onOut(); } else offline(); };

  const partOf = (gender) => info.forms[gender === 'male' ? 'man' : 'woman'];
  const appCopy = () => { const a = get('anketa'); return a && (!a.owner || a.owner === account()?.userId) ? a : null; };
  function keepApp() {
    const a = appCopy();
    if (a) put('anketa', { ...a, answers: { ...own }, v: form?.version || a.v, sent: true, owner: account().userId, fresh: false });
  }
  const save = () => request('/api/gsl/anketa', { answers: own, ...(form?.version ? { v: form.version } : {}) }).then(keepApp);

  async function load() {
    page.replaceChildren(h('p', { class: 'faint' }, '…'));
    try {
      const [i, mine, me] = await Promise.all([request(`/api/gsl/anketa/invite/${token}`), request('/api/gsl/anketa'), request('/api/me?app=anketa')]);
      inv = i;
      const a = appCopy();
      own = { ...(mine.answers?.answers || {}), ...(a?.sent === false ? a.answers : {}) };
      const part = me.apps?.[me.gender === 'male' ? 'gsl-man' : 'gsl-woman'];
      gslOpen = Boolean(me.gender && part?.on && (!part.until || new Date(part.until) > new Date()));
      form = partOf(inv.gender);
      if (inv.state === 'ready') await results();
      draw();
    } catch (e) { failed(e); }
  }

  async function results() {
    const r = await request(`/api/gsl/anketa/results?lang=${lang()}`);
    g = r.guests.find((x) => x.id === inv.id) || null;
  }

  /* ── «Соединить» ─────────────────────────────────────────────────────────────────────────────────── */

  function drawOffer() {
    const name = inv.from.name;
    const err = h('p', { class: 'anketa-error', role: 'alert' });
    let gender = inv.gender;
    const n = countOf(own) || countOf(guest?.answers || {});
    const yes = h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: async () => {
      if (!gender) { err.textContent = at('in.needGender'); return; }
      // Анкета — для пары мужчина–женщина; пол выбирается один раз, поэтому неподходящий здесь не записываем
      if (inv.from.gender === gender) { err.textContent = at('guestSameGender'); return; }
      yes.disabled = true;
      err.textContent = '';
      try {
        if (!inv.gender) {
          await request('/api/me/gender', { gender });
          inv.gender = gender;
          put('account', Object.assign(session, { gender }));
        }
        form = partOf(gender);
        if (guest) own = { ...guest.answers, ...own };
        if (Object.keys(own).length) await save();
        const r = await request(`/api/gsl/anketa/invite/${token}`, guest?.id ? { guest: { id: guest.id, secret: guest.secret } } : {});
        inv = { ...inv, ...r, gender };
        mode = countOf(own) ? 'result' : 'form'; // анкета уже была — сразу итог, как обещает карточка
        if (guest) { onMoved(); guest = null; }
        if (inv.state === 'ready') await results();
        draw();
        scrollTo(0, 0);
      } catch (e) {
        if (e.status === 401) { failed(e); return; }
        yes.disabled = false;
        err.textContent = at('offline');
      }
    } }, at('invite.join'));
    const pick = inv.gender ? null : h('div', { class: 'segmented', role: 'radiogroup', 'aria-label': at('guestGender') }, ...[['female', at('woman')], ['male', at('man')]].map(([v, l]) => h('button', {
      type: 'button', class: 'segmented__option', role: 'radio', 'aria-checked': 'false', dataset: { g: v },
      onclick: (e) => { gender = v; err.textContent = ''; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-checked', String(b === e.currentTarget)); },
    }, l)));
    say(h('section', { class: 'card anketa-ask-in' },
      h('h1', { class: 'card__title' }, at('invite.title', { name })),
      h('p', { class: 'card__text' }, h('b', {}, at('invite.rule', { name }))),
      h('p', { class: 'card__text' }, at(n ? 'invite.have' : 'invite.empty')),
      pick ? h('p', { class: 'field__label' }, at('guestGender')) : null, pick,
      yes, err, h('p', { class: 'faint' }, at('invite.private'))), who());
  }

  /* ── Вопросы и итог ──────────────────────────────────────────────────────────────────────────────── */

  const marks = () => { paintLive(page, g?.result, inv.from.name); page.querySelector('.anketa-live-host')?.replaceChildren(liveBar(g?.result, inv.from.name)); };
  const go = (next) => { mode = next; draw(); scrollTo(0, 0); };

  function drawForm() {
    sender ??= createSender({
      post: async () => { await save(); await results(); if (mode === 'form') marks(); },
      onState: (now, e) => {
        if (now === 'stopped' && e?.status === 401) { failed(e); return; }
        const el = page.querySelector('.anketa-status');
        if (el) el.textContent = now === 'saved' ? at('guestSaved') : now === 'waiting' ? at('in.waiting') : now === 'stopped' ? at('guestError') : '';
      },
    });
    const err = h('p', { class: 'anketa-error', role: 'alert' });
    const done = h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: async () => {
      if (!countOf(own)) { err.textContent = at('guestNeedAny'); return; }
      done.disabled = true;
      if (await sender.flush()) {
        try { await request(`/api/gsl/anketa/guests/${inv.id}/done`, {}); await results(); go('result'); return; } catch (e) { if (e.status === 401) { failed(e); return; } }
      }
      done.disabled = false;
      err.textContent = at('guestError');
    } }, at('guestDone'));
    say(h('h1', { class: 'screen-title' }, at('title')),
      h('div', { class: 'anketa-live-host' }),
      formView(form, {
        open, lang: lang(), skip: ['birth', 'intim'],
        get: (k) => own[k],
        set: (k, v) => { if (v === undefined) delete own[k]; else own[k] = v; sender.touch(); },
      }),
      h('p', { class: 'faint anketa-status', role: 'status' }),
      h('section', { class: 'card anketa-finish' }, h('p', { class: 'card__text' }, at('invite.finishLead', { name: inv.from.name })), done, err), who());
    marks();
  }

  async function toCabinet() {
    let code = '';
    try { code = (await request('/api/game/pass', {})).code; } catch { /* войдёт там сам */ }
    location.href = `${GAME}/cabinet/${code ? `#pass=${encodeURIComponent(code)}` : ''}`;
  }

  function drawResult() {
    say(h('h1', { class: 'screen-title' }, at('in.result', { name: inv.from.name })),
      g?.result ? resultView(g.result, inv.from.name) : h('p', { class: 'card card__text' }, at('guestResultWait', { name: inv.from.name })),
      h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => go('form') }, at('guestEdit')),
      h('section', { class: 'card anketa-ask-in' }, h('p', { class: 'card__text' }, at(gslOpen ? 'in.app' : 'in.cabinet')),
        gslOpen ? h('a', { class: 'btn btn--gold', href: `./#/anketa?result=${inv.id}` }, at('in.appBtn'))
          : h('button', { type: 'button', class: 'btn btn--gold', onclick: toCabinet }, at('in.cabinetBtn'))), who());
  }

  function draw() {
    document.documentElement.toggleAttribute('data-member', true);
    if (inv.gender === 'male') document.documentElement.setAttribute('data-side', 'man'); else document.documentElement.removeAttribute('data-side');
    if (inv.state === 'own') { onOwn(); return; }
    if (inv.state === 'open') { drawOffer(); return; }
    if (inv.state !== 'ready') {
      const text = { pair: 'invite.pair', closed: 'invite.closed', same_gender: 'guestSameGender' }[inv.state];
      say(h('section', { class: 'card anketa-ask-in' }, h('h1', { class: 'card__title' }, at('invite.title', { name: inv.from.name })), h('p', { class: 'card__text' }, at(text)),
        gslOpen ? h('a', { class: 'btn btn--gold', href: inv.state === 'pair' ? './#/anketa?result=pair' : './#/anketa' }, at('in.appBtn')) : null), who());
      return;
    }
    mode ??= g?.filling || !countOf(own) ? 'form' : 'result';
    if (mode === 'form') drawForm(); else drawResult();
  }

  await load();
  /** Сменили язык: вопросы и подписи — заново, ответы те же. */
  return { relang: async (next) => { info = next; form = partOf(inv?.gender); try { if (inv?.state === 'ready') await results(); } catch { /* надписи сменятся, итог — прежний */ } if (inv) draw(); } };
}
