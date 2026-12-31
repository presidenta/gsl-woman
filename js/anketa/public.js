import { h } from '../core/dom.js';
import { API_BASE } from '../config.js';
import { formView } from './form.js';
import { resultView, secondResultView } from './result.js';
import { at } from './texts.js';
import './texts-guest.js';
import { consentLine, liveBar, paintLive } from './live.js';
import { createSender } from './sender.js';
import { ht } from '../honest-test/texts.js';
import { resultCard } from '../honest-test/honest.js';
import { upgrade } from './upgrade.js';

/* Язык страницы гостя (владелец 26.11.2026: анкета — на русском, украинском и английском): выбранный раньше на этом
   устройстве, иначе — язык браузера (украинский → UA, английский и прочие → EN, русский → RU). Переключатель — вверху. */
const LANG_KEY = 'gsl-anketa-lang';
const LANGS = [['ru', 'RU'], ['ua', 'UA'], ['en', 'EN']];
function guessLang() {
  try { const saved = localStorage.getItem(LANG_KEY); if (LANGS.some(([l]) => l === saved)) return saved; } catch { /* приватное окно */ }
  for (const l of navigator.languages || [navigator.language || '']) {
    const p = String(l).toLowerCase().slice(0, 2);
    if (p === 'uk') return 'ua';
    if (p === 'ru') return 'ru';
    if (p === 'en') return 'en';
  }
  return 'ru';
}
let lang = guessLang();
const applyLang = () => { document.documentElement.lang = lang === 'ua' ? 'uk' : lang; };
applyLang();

/* СТРАНИЦА ГОСТЯ «ЕДИНОЙ АНКЕТЫ ПАРТНЁРА» (anketa.html#<ссылка>). Владелец 26.11.2026: анкету отправляют ссылкой, «как
   реферальную»; кто открыл — заполняет без входа и сразу видит итог, может сразу оставить заявку на доступ к приложению.

   Ответы уходят сразу, по одному (владелец 28.12.2026: «заполнение анкеты — это уже согласие на обмен данными»): строка об
   этом — до первого вопроса, согласие — первый ответ; само открытие ссылки ничего не отправляет. Под ответом сразу видно,
   совпало ли (live.js). Отметки «Интим 18⁺» уходят только с «Готово». После «Готово» — итог и приглашение завести кабинет.

   Черновик и «кто я» — на этом устройстве (ключ gsl-anketa-guest:<ссылка>): закрыл страницу — вернулся к тому же месту;
   после сохранения — id и secret, по ним итог открывается снова и ответы можно поправить. Сервер — planner
   gsl/anketa/routes.js (/api/anketa/…). Приложение и его хранилище здесь не грузятся. */

const page = document.getElementById('page');
const token = decodeURIComponent(location.hash.slice(1)).replace(/[^A-Za-z0-9_-]/g, '');
const KEY = `gsl-anketa-guest:${token}`;
const open = new Set(); // всё закрыто (376)

let info = null; // { from, forms }
let state = load();
let result = null;
let mode = state.id && state.done !== false ? 'result' : 'form'; // записи до 28.12.2026 (без done) — отправленные целиком

function load() {
  try { return { answers: {}, intim: {}, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch { return { answers: {}, intim: {} }; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* приватное окно — живёт до закрытия */ }
}

async function api(path, body) {
  const res = await fetch(API_BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error || 'other'), { status: res.status });
  return data;
}

const part = () => (state.gender === 'male' ? 'man' : 'woman');
function paintSide() {
  if (state.gender === 'male') document.documentElement.setAttribute('data-side', 'man');
  else document.documentElement.removeAttribute('data-side');
}

/** Маленький переключатель языка, как на входе в приложение: «RU ▾» без рамки. */
function langSwitch() {
  const sel = h('select', { class: 'anketa-lang', 'aria-label': at('guestLang') },
    ...LANGS.map(([l, label]) => h('option', { value: l, selected: l === lang }, label)));
  sel.addEventListener('change', async () => {
    lang = sel.value;
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* приватное окно */ }
    applyLang();
    // Вопросы и подписи итога — с сервера на новом языке; ответы — те же (ключи на всех языках одни)
    try {
      info = await api(`/api/anketa/${token}?lang=${lang}`);
      if (state.id) result = (await api(`/api/anketa/${token}/${state.id}`, { secret: state.secret, lang })).result;
    } catch { /* без сети — надписи сменятся, вопросы останутся прежними */ }
    draw();
  });
  return sel;
}

function header() {
  return [
    h('div', { class: 'anketa-page__top' }, h('p', { class: 'caps anketa-page__brand' }, at('brand')), langSwitch()),
    h('h1', { class: 'screen-title' }, at('guestFrom', { name: info.from.name, gender: info.from.gender })),
  ];
}

/* Ссылку открыл участник (владелец 28.12.2026; invite.js): кабинет в этом же браузере — кнопка сразу, иначе — подсказка, как
   открыть её у себя. Читается только запись «кто вошёл» и своя ссылка; само приложение здесь не грузится. */
function own(key) { try { return JSON.parse(localStorage.getItem(`gsl-woman:${key}`)); } catch { return null; } }
const account = own('account')?.token ? own('account') : null;
const isMine = () => Boolean(account) && own('anketa')?.link === token;
function memberCard() {
  const me = String(account?.displayName || '').trim().split(/\s+/)[0];
  return h('section', { class: 'card anketa-member' },
    h('h2', { class: 'card__title' }, at('memberTitle')),
    h('p', { class: 'card__text' }, me ? at('memberHere', { me }) : at('memberLead', { name: info.from.name })),
    h('a', { class: `btn ${account ? 'btn--gold' : 'btn--ghost'}`, href: `./#/anketa?from=${token}` }, at('memberBtn')),
    account ? null : h('p', { class: 'faint' }, at('memberApp')),
    account ? null : h('p', { class: 'faint' }, at('memberNew')));
}
function drawOwn() {
  page.replaceChildren(h('div', { class: 'anketa-page__top' }, h('p', { class: 'caps anketa-page__brand' }, at('brand')), langSwitch()),
    h('section', { class: 'card anketa-member' }, h('p', { class: 'card__text' }, at('invite.own')),
      h('a', { class: 'btn btn--gold', href: './#/anketa?result' }, at('resultsTitle'))));
}

const newId = () => crypto.randomUUID();
const newSecret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, '-').replace(/\//g, '_');
const answered = () => Object.keys(state.answers).some((k) => !k.startsWith('birth.'));
const extra = () => (state.v ? { v: state.v, old: state.old || {} } : {});

/* Отправка по мере ответов: id и ключ придумывает страница — повтор после обрыва попадёт в ту же запись */
const sender = createSender({
  post: async () => {
    if (!state.id) { state.next ||= { id: newId(), secret: newSecret() }; save(); }
    const { id, secret } = state.id ? state : state.next;
    const r = await api(`/api/anketa/${token}/${id}/save`, { secret, name: state.name?.trim() || at('guestNoName'), gender: state.gender, answers: state.answers, rev: Date.now(), lang, ...extra() });
    Object.assign(state, { id, secret, next: null, done: state.done === undefined && state.id ? undefined : Boolean(state.done) });
    result = r.result;
    paintLiveNow();
  },
  onState: (now, e) => {
    state.dirty = now !== 'saved';
    save();
    if (now === 'stopped' && e?.message === 'moved') { drawMoved(); return; }
    const el = page.querySelector('.anketa-status');
    if (el) el.textContent = now === 'saved' ? at('guestSaved') : now === 'waiting' ? at('guestWaiting') : now === 'stopped' ? at('guestError') : '';
  },
});
addEventListener('online', () => sender.now());
/** Человек ответил: сохранить здесь и отправить. Пустую анкету не заводим. */
function changed() { save(); if (state.gender && (state.id || answered())) sender.touch(); }
function paintLiveNow() {
  if (mode === 'result') return;
  paintLive(page, result, info.from.name);
  page.querySelector('.anketa-live-host')?.replaceChildren(...(state.id ? [liveBar(result, info.from.name)] : []));
}

/* В КОНЦЕ — СВОЙ КАБИНЕТ (владелец 28.12.2026: «в конце человеку предлагают зарегистрироваться в проект»). Заявку, как и раньше,
   одобряет администратор; ответы и связь с отправителем переходят в кабинет (planner gsl/anketa/ties.js → moveGuest). */
function joinCard() {
  const name = info.from.name;
  const email = h('input', { class: 'input', type: 'email', value: state.email || '', maxlength: '120', autocomplete: 'email', placeholder: at('guestEmail'), 'aria-label': at('guestEmail') });
  const phone = h('input', { class: 'input', type: 'tel', value: state.phone || '', maxlength: '32', autocomplete: 'tel', placeholder: at('guestPhone'), 'aria-label': at('guestPhone') });
  email.addEventListener('change', () => { state.email = email.value.trim(); save(); });
  phone.addEventListener('change', () => { state.phone = phone.value.trim(); save(); });
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: () => { state.email = email.value.trim(); state.phone = phone.value.trim(); submit(btn, err, true); } }, at('joinBtn'));
  return h('section', { class: 'card anketa-cta' },
    h('h2', { class: 'card__title' }, at('joinTitle')), h('p', { class: 'card__text' }, at('joinLead', { name })),
    h('ol', { class: 'anketa-cta__steps' }, ...at('joinSteps').map((x) => h('li', {}, x.replace('{name}', name)))),
    email, phone, btn, err);
}
function drawMoved() {
  page.replaceChildren(...header(), h('section', { class: 'card anketa-member' }, h('h2', { class: 'card__title' }, at('movedTitle')),
    h('p', { class: 'card__text' }, at('movedLead', { name: info.from.name })), h('a', { class: 'btn btn--gold', href: './#/anketa?result' }, at('memberBtn'))));
}

/** Черновик, начатый до новой анкеты (28.12.2026), — по новой анкете. */
function migrate() {
  const form = info.forms[part()];
  if (!form.splits) return;
  const { answers, old } = upgrade(state.answers, form);
  Object.assign(state, { answers, old: { ...state.old, ...old }, v: form.version });
  save();
}

/** «Готово» (join — заявка на доступ): вся анкета вместе с отметками интима. */
async function submit(btn, err, join = false) {
  if (!state.name?.trim() || !state.gender) { err.textContent = at('guestNeedName'); return; }
  if (!answered()) { err.textContent = at('guestNeedAny'); return; }
  if (join && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email || '')) { err.textContent = at('guestNeedEmail'); return; }
  err.textContent = '';
  btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = at('guestSaving');
  try {
    if (!state.id) sender.touch(); // запись ещё не заведена (связь только появилась)
    if (!await sender.flush()) throw new Error('offline');
    const body = { id: state.id, secret: state.secret, name: state.name.trim(), gender: state.gender, answers: state.answers, intim: state.intim, lang, ...extra() };
    if (join) Object.assign(body, { join: true, email: state.email, ...(state.phone ? { phone: state.phone } : {}) });
    const r = await api(`/api/anketa/${token}`, body);
    Object.assign(state, { joined: r.joined || state.joined, done: true });
    save();
    result = r.result;
    mode = 'result';
    draw();
    scrollTo(0, 0);
  } catch (e) {
    if (e.message === 'moved') { drawMoved(); return; }
    err.textContent = e.message === 'same_gender' ? at('guestSameGender') : at('guestError');
    btn.disabled = false;
    btn.textContent = label;
  }
}

/* Вторая анкета у гостя (владелец 28.12.2026): та же ссылка, те же ответы — открывается следом за главной. */
const goTo = (next) => { mode = next; draw(); scrollTo(0, 0); };
const nameMissing = () => !state.name?.trim() || !state.gender;

const secondStarted = () => Object.keys(state.answers).some((k) => k.startsWith('exchange.'));
const myResult = () => resultCard(info.forms[part()].blocks.find((b) => b.key === 'exchange').items.filter((i) => i.type === 'deal'), (k) => state.answers[k], part());

function drawSecond() {
  const mine = myResult();
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block' }, at('guestDone'));
  // Имя — в главной: без него вернуть туда
  btn.addEventListener('click', () => { if (nameMissing()) { goTo('form'); page.querySelector('.anketa-error').textContent = at('guestNeedName'); } else submit(btn, err); });
  page.replaceChildren(
    ...header(),
    h('h1', { class: 'screen-title' }, ht('title', part())),
    h('section', { class: 'card anketa-member' }, h('p', { class: 'anketa-consent' }, h('b', {}, at('consentSecond')))),
    formView(info.forms[part()], {
      second: true, open, lang, onChange: mine.paint,
      get: (k) => state.answers[k],
      set: (k, v) => { if (v === undefined) delete state.answers[k]; else state.answers[k] = v; changed(); },
    }),
    mine.node,
    h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => goTo('form') }, at('secondBack')),
    h('p', { class: 'faint anketa-status', role: 'status' }),
    btn, err);
}

function drawForm() {
  const name = h('input', { class: 'input', value: state.name || '', maxlength: '40', autocomplete: 'given-name' });
  name.addEventListener('change', () => { state.name = name.value.trim(); if (state.id) changed(); else save(); });
  const genders = [['female', at('woman')], ['male', at('man')]];
  const seg = h('div', { class: 'segmented', role: 'radiogroup' }, ...genders.map(([v, l]) => h('button', {
    type: 'button', class: 'segmented__option', role: 'radio', 'aria-checked': String(state.gender === v),
    onclick: () => { state.gender = v; save(); paintSide(); draw(); },
  }, l)));
  const form = info.forms[part()];
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block' }, at('guestDone'));
  btn.addEventListener('click', () => submit(btn, err));
  page.replaceChildren(
    ...header(),
    h('p', { class: 'help__intro' }, at('guestLead', { name: info.from.name })),
    state.id ? null : memberCard(), // уже ответил(а) гостем — правит здесь
    h('section', { class: 'card anketa-who' },
      h('label', { class: 'field__label' }, at('guestName')), name, h('p', { class: 'faint' }, at('guestNameLead')),
      /* Анкета — для пары мужчина–женщина (владелец 01.12.2026): пол — противоположный тому, кто прислал, без выбора.
         Пол присылающего неизвестен — выбор, как раньше */
      ...(info.from.gender
        ? [h('p', { class: 'card__text anketa-who__pair' }, at('guestPairOnly', { who: state.gender === 'male' ? at('man') : at('woman') }))]
        : [h('p', { class: 'field__label anketa-who__label' }, at('guestGender')), seg])),
    h('p', { class: 'faint' }, at('guestAdult')),
    h('section', { class: 'card anketa-member' }, consentLine(!state.id)), // до первого вопроса
    h('div', { class: 'anketa-live-host' }),
    state.gender ? formView(form, {
      get: (k) => state.answers[k],
      set: (k, v) => { if (v === undefined) delete state.answers[k]; else state.answers[k] = v; changed(); },
      open,
      next: h('button', { type: 'button', class: 'btn btn--gold', onclick: () => goTo('second') }, at('stepNext', { title: ht('short') })),
      intim: {
        inline: true,
        note: at('consentIntim'),
        marks: () => state.intim,
        setMark: (k, m) => { if (m) state.intim[k] = m; else delete state.intim[k]; save(); },
      },
      // «Сохранить» у данных рождения: в браузере гостя пишется и так, по вводу; «Сохранено» видно на самой кнопке
      save,
      // Подсказки города рождения — тот же адрес сервера, без входа
      geo: async (q) => (await api(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${lang}`)).places || [],
      lang,
    }) : null,
    h('p', { class: 'faint anketa-status', role: 'status' }),
    state.gender ? h('section', { class: 'card anketa-finish' }, h('p', { class: 'card__text' }, at('guestDoneLead', { name: info.from.name })),
      h('p', { class: 'faint' }, at('guestIntimLater')), btn, err) : null,
  );
  paintLiveNow();
}

/* «Попросить открыть интим» (владелец 22.12.2026): интим участника под замком — гость просит; участнику приходит
   уведомление и пометка в «Нашем итоге», открыть он может именно этому человеку. Ответ «уже открыто» — итог заново. */
function askNode() {
  if (state.intimAsked) return h('p', { class: 'faint anketa-ask__done' }, `✓ ${at('intimAsked', { them: info.from.name })}`);
  const btn = h('button', {
    type: 'button', class: 'btn btn--ghost anketa-ask',
    onclick: async () => {
      btn.disabled = true;
      try {
        const r = await api(`/api/anketa/${token}/${state.id}/ask-intim`, { secret: state.secret });
        if (r.open) result = (await api(`/api/anketa/${token}/${state.id}`, { secret: state.secret, lang })).result;
        else state.intimAsked = true;
        save();
        draw();
      } catch {
        btn.disabled = false;
        btn.textContent = at('guestError');
      }
    },
  }, at('intimAsk'));
  return btn;
}

function drawResult() {
  const nodes = [...header()];
  if (state.joined) nodes.push(h('p', { class: 'card anketa-ok' }, at('guestJoined')));
  nodes.push(h('h2', { class: 'caps plates__heading' }, at('guestResults')));
  nodes.push(result ? resultView(result, info.from.name, { ask: askNode() }) : h('p', { class: 'faint' }, at('guestResultWait', { name: info.from.name })));
  nodes.push(h('button', { type: 'button', class: 'btn btn--ghost btn--block anketa-edit', onclick: () => { mode = 'form'; draw(); scrollTo(0, 0); } }, at('guestEdit')));
  // Вторая анкета — своим итогом; ещё не заполнена — кнопка к ней
  nodes.push(h('h2', { class: 'caps plates__heading' }, ht('short')));
  if (secondStarted()) nodes.push(myResult().node); // личный итог — и без ответов второго (28.12.2026)
  if (result) nodes.push(secondResultView(result, info.from.name));
  nodes.push(h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => goTo('second') },
    at(secondStarted() ? 'guestEdit' : 'secondFill')));
  // Участнику кабинет не предлагаем: он уже есть — перенести ответы туда
  if (account) nodes.push(memberCard());
  else if (!state.joined) nodes.push(joinCard());
  page.replaceChildren(...nodes);
}

function draw() {
  paintSide();
  if (isMine()) { drawOwn(); return; }
  if (mode === 'result') drawResult();
  else if (mode === 'second') drawSecond();
  else drawForm();
}

async function start() {
  page.replaceChildren(h('p', { class: 'faint' }, '…'));
  if (!token) { page.replaceChildren(h('p', { class: 'card__text' }, at('guestNotFound'))); return; }
  try {
    info = await api(`/api/anketa/${token}?lang=${lang}`);
  } catch (e) {
    page.replaceChildren(h('p', { class: 'card__text' }, e.status === 404 ? at('guestNotFound') : at('guestError')));
    return;
  }
  // Пол — противоположный тому, кто прислал: анкета для пары мужчина–женщина (владелец 01.12.2026)
  if (info.from.gender) state.gender = info.from.gender === 'female' ? 'male' : 'female';
  migrate();
  if (state.id) {
    try {
      const r = await api(`/api/anketa/${token}/${state.id}`, { secret: state.secret, lang });
      result = r.result;
      state.joined = r.joined;
      state.intimAsked = r.intimAsked === true;
    } catch (e) {
      if (e.message === 'moved') { drawMoved(); return; }
      if (e.status === 404) Object.assign(state, { id: null, secret: null, done: false });
      mode = 'form';
    }
  }
  draw();
  // Прошлый раз ответы не успели уйти (согласие уже было: запись начата) — отправить
  if (state.dirty && (state.id || state.next)) sender.touch();
}

start();
