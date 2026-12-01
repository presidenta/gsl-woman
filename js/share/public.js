import { h } from '../core/dom.js';
import { API_BASE } from '../config.js';
import { setLang, setSide } from '../core/i18n.js';
import { formView } from '../anketa/form.js';
import { at } from '../anketa/texts.js';
import * as quiz from '../love-quiz/quiz.js';
import { st } from './texts.js';

/* СТРАНИЦА ГОСТЯ «КАРТЫ РОЖДЕНИЯ И ЯЗЫКИ ЛЮБВИ» (share.html#<ссылка>, README.md). Порядок — как у «Единой анкеты»
   (../anketa/public.js): без входа, черновик на этом устройстве, после сохранения — id и secret. Шаги (владелец
   01.12.2026: «сначала имя, дата рождения, время и город, а потом анкета 5 языков любви»):
     1. имя, кто ты, дата, время, город рождения — «Дальше» сохраняет их сразу (дошёл до сюда — дата уже у хозяина);
     2. анкета «Пять языков любви» о себе (js/love-quiz/) — итог дописывается к ответу;
     3. «Готово»; можно попросить у администратора доступ к приложению. */

const LANG_KEY = 'gsl-anketa-lang'; // общий с анкетой партнёра: выбранный язык помнится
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
const applyLang = () => { document.documentElement.lang = lang === 'ua' ? 'uk' : lang; setLang(lang); };
applyLang();

const page = document.getElementById('page');
const token = decodeURIComponent(location.hash.slice(1)).replace(/[^A-Za-z0-9_-]/g, '');
const KEY = `gsl-share-guest:${token}`;
const open = new Set(['birth']);

let info = null; // { kind, from }
let state = load(); // { name, gender, birth: { date, time, city }, love, id, secret, joined, join, email, phone, step }

function load() {
  try { return { birth: {}, step: 'birth', ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch { return { birth: {}, step: 'birth' }; }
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

/** Отправить то, что есть: рождение, языки любви (если анкета пройдена), заявку (если отмечена). */
async function send() {
  const body = { name: state.name.trim(), data: { birth: state.birth, love: state.love || null } };
  if (state.gender) body.gender = state.gender;
  if (state.id) Object.assign(body, { id: state.id, secret: state.secret });
  if (state.join && state.email) Object.assign(body, { join: true, email: state.email, ...(state.phone ? { phone: state.phone } : {}) });
  const r = await api(`/api/share/${token}`, body);
  Object.assign(state, { id: r.id, secret: r.secret, joined: r.joined || state.joined });
  save();
}

function paintSide() {
  if (state.gender === 'male') document.documentElement.setAttribute('data-side', 'man');
  else document.documentElement.removeAttribute('data-side');
  setSide(state.gender === 'male' ? 'man' : 'woman');
}

function langSwitch() {
  const sel = h('select', { class: 'anketa-lang', 'aria-label': at('guestLang') },
    ...LANGS.map(([l, label]) => h('option', { value: l, selected: l === lang }, label)));
  sel.addEventListener('change', () => {
    lang = sel.value;
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* приватное окно */ }
    applyLang();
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

/* Шаг 1: имя, кто ты, данные рождения (поля — те же, что у анкеты партнёра: дата, время, город с подсказками) */
function drawBirth() {
  const name = h('input', { class: 'input', value: state.name || '', maxlength: '40', autocomplete: 'given-name' });
  name.addEventListener('change', () => { state.name = name.value.trim(); save(); });
  const seg = h('div', { class: 'segmented', role: 'radiogroup' }, ...[['female', at('woman')], ['male', at('man')]].map(([v, l]) => h('button', {
    type: 'button', class: 'segmented__option', role: 'radio', 'aria-checked': String(state.gender === v),
    onclick: () => { state.gender = v; save(); paintSide(); draw(); },
  }, l)));
  const form = {
    blocks: [{
      key: 'birth', title: st('birthTitle'),
      items: [{ key: 'date', type: 'date', label: st('date') }, { key: 'time', type: 'time', label: st('time') }, { key: 'city', type: 'place', label: st('city') }],
    }],
  };
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block' }, st('next'));
  btn.addEventListener('click', async () => {
    state.name = name.value.trim();
    if (!state.name || !state.gender || !/^\d{4}-\d{2}-\d{2}$/.test(state.birth.date || '')) { err.textContent = st('needBirth'); return; }
    err.textContent = '';
    btn.disabled = true;
    btn.textContent = at('guestSaving');
    try {
      await send();
      state.step = state.love ? 'done' : 'quiz';
      save();
      draw();
      scrollTo(0, 0);
    } catch {
      err.textContent = at('guestError');
      btn.disabled = false;
      btn.textContent = st('next');
    }
  });
  page.replaceChildren(
    ...header(),
    h('p', { class: 'help__intro' }, st('guestLead', { name: info.from.name })),
    h('section', { class: 'card anketa-who' },
      h('label', { class: 'field__label' }, at('guestName')), name,
      h('p', { class: 'field__label anketa-who__label' }, at('guestGender')), seg),
    formView(form, {
      only: ['birth'],
      get: (k) => state.birth[k.split('.')[1]],
      set: (k, v) => { const f = k.split('.')[1]; if (v === undefined) delete state.birth[f]; else state.birth[f] = v; save(); },
      open,
      geo: async (q) => (await api(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${lang}`)).places || [],
      lang,
    }),
    btn,
    err,
  );
}

/* Шаг 2: анкета «Пять языков любви» о себе — та же, что в приложении */
function startQuiz() {
  quiz.open({
    mode: 'self',
    title: st('quizTitle'),
    saveText: st('quizSave'),
    names: at('love'),
    lang,
    saved: null,
    onResult: (r) => {
      state.love = r;
      save();
      send().catch(() => {}); // нет сети — уйдёт с «Готово» на шаге 3
    },
    // «Готово» — ещё раз отправить: если итог в onResult не ушёл (не было сети), уйдёт сейчас
    onSave: async () => {
      state.step = 'done';
      save();
      try { await send(); } catch { /* без сети — ответ уйдёт при следующем «Готово» или заявке */ }
      draw();
      scrollTo(0, 0);
    },
    redraw: draw,
  });
}

function drawQuiz() {
  if (!quiz.isOpen()) startQuiz();
  page.replaceChildren(...header(), quiz.node() || h('p', { class: 'faint' }, '…'));
}

/* Шаг 3: готово; заявка на доступ к приложению — как у анкеты партнёра */
function joinBox() {
  const email = h('input', { class: 'input', type: 'email', value: state.email || '', maxlength: '120', placeholder: at('guestEmail') });
  const phone = h('input', { class: 'input', type: 'tel', value: state.phone || '', maxlength: '32', placeholder: at('guestPhone') });
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block' }, st('joinSend'));
  btn.addEventListener('click', async () => {
    state.email = email.value.trim();
    state.phone = phone.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email)) { err.textContent = at('guestNeedEmail'); return; }
    state.join = true;
    save();
    btn.disabled = true;
    try { await send(); draw(); } catch { err.textContent = at('guestError'); btn.disabled = false; }
  });
  return h('section', { class: 'card anketa-join' },
    h('p', { class: 'card__text' }, at('guestCta')),
    h('p', { class: 'card__text' }, at('guestJoin')),
    h('div', { class: 'anketa-join__fields' }, email, phone), btn, err);
}

function drawDone() {
  page.replaceChildren(
    ...header(),
    h('section', { class: 'card anketa-ok' },
      h('h2', { class: 'card__title' }, st('doneTitle')),
      h('p', { class: 'card__text' }, state.love ? st('doneText', { name: info.from.name }) : st('doneNoLove'))),
    state.joined ? h('p', { class: 'card anketa-ok' }, at('guestJoined')) : joinBox(),
    h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => { state.step = 'quiz'; save(); quiz.close(); draw(); scrollTo(0, 0); } },
      state.love ? st('retakeQuiz') : st('takeQuiz')),
    h('button', { type: 'button', class: 'btn btn--ghost btn--block anketa-edit', onclick: () => { state.step = 'birth'; save(); draw(); scrollTo(0, 0); } }, st('edit')),
  );
}

function draw() {
  paintSide();
  if (state.step === 'quiz' && state.id) drawQuiz();
  else if (state.step === 'done' && state.id) drawDone();
  else drawBirth();
}

async function start() {
  page.replaceChildren(h('p', { class: 'faint' }, '…'));
  if (!token) { page.replaceChildren(h('p', { class: 'card__text' }, at('guestNotFound'))); return; }
  try {
    info = await api(`/api/share/${token}`);
  } catch (e) {
    page.replaceChildren(h('p', { class: 'card__text' }, e.status === 404 ? at('guestNotFound') : at('guestError')));
    return;
  }
  draw();
}

start();
