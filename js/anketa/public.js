import { h } from '../core/dom.js';
import { API_BASE } from '../config.js';
import { formView } from './form.js';
import { resultView } from './result.js';
import { at } from './texts.js';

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
let mode = state.id ? 'result' : 'form';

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

function joinBox() {
  const email = h('input', { class: 'input', type: 'email', value: state.email || '', maxlength: '120', placeholder: at('guestEmail') });
  const phone = h('input', { class: 'input', type: 'tel', value: state.phone || '', maxlength: '32', placeholder: at('guestPhone') });
  email.addEventListener('change', () => { state.email = email.value.trim(); save(); });
  phone.addEventListener('change', () => { state.phone = phone.value.trim(); save(); });
  const fields = h('div', { class: 'anketa-join__fields' }, email, phone);
  const box = h('input', { type: 'checkbox', checked: !!state.join });
  const sync = () => { fields.hidden = !box.checked; };
  box.addEventListener('change', () => { state.join = box.checked; save(); sync(); });
  sync();
  return h('div', { class: 'card anketa-join' }, h('label', { class: 'anketa-join__row' }, box, h('span', {}, at('guestJoin'))), fields);
}

async function submit(btn, err) {
  if (!state.name?.trim() || !state.gender) { err.textContent = at('guestNeedName'); return; }
  const core = Object.keys(state.answers).filter((k) => !k.startsWith('birth.')).length;
  if (core < 3) { err.textContent = at('guestNeedAny'); return; }
  if (state.join && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email || '')) { err.textContent = at('guestNeedEmail'); return; }
  err.textContent = '';
  btn.disabled = true;
  btn.textContent = at('guestSaving');
  try {
    const body = { name: state.name.trim(), gender: state.gender, answers: state.answers, intim: state.intim, lang };
    if (state.id) Object.assign(body, { id: state.id, secret: state.secret });
    if (state.join) Object.assign(body, { join: true, email: state.email, ...(state.phone ? { phone: state.phone } : {}) });
    const r = await api(`/api/anketa/${token}`, body);
    Object.assign(state, { id: r.id, secret: r.secret, joined: r.joined || state.joined });
    save();
    result = r.result;
    mode = 'result';
    draw();
    scrollTo(0, 0);
  } catch (e) {
    err.textContent = e.message === 'same_gender' ? at('guestSameGender') : at('guestError');
    btn.disabled = false;
    btn.textContent = at('guestSave');
  }
}

function drawForm() {
  const name = h('input', { class: 'input', value: state.name || '', maxlength: '40', autocomplete: 'given-name' });
  name.addEventListener('change', () => { state.name = name.value.trim(); save(); });
  const genders = [['female', at('woman')], ['male', at('man')]];
  const seg = h('div', { class: 'segmented', role: 'radiogroup' }, ...genders.map(([v, l]) => h('button', {
    type: 'button', class: 'segmented__option', role: 'radio', 'aria-checked': String(state.gender === v),
    onclick: () => { state.gender = v; save(); paintSide(); draw(); },
  }, l)));
  const form = info.forms[part()];
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block' }, at('guestSave'));
  btn.addEventListener('click', () => submit(btn, err));
  page.replaceChildren(
    ...header(),
    h('p', { class: 'help__intro' }, at('guestLead', { name: info.from.name })),
    h('section', { class: 'card anketa-who' },
      h('label', { class: 'field__label' }, at('guestName')), name,
      /* Анкета — для пары мужчина–женщина (владелец 01.12.2026): пол — противоположный тому, кто прислал, без выбора.
         Пол присылающего неизвестен — выбор, как раньше */
      ...(info.from.gender
        ? [h('p', { class: 'card__text anketa-who__pair' }, at('guestPairOnly', { who: state.gender === 'male' ? at('man') : at('woman') }))]
        : [h('p', { class: 'field__label anketa-who__label' }, at('guestGender')), seg])),
    h('p', { class: 'faint' }, at('guestAdult')),
    state.gender ? formView(form, {
      get: (k) => state.answers[k],
      set: (k, v) => { if (v === undefined) delete state.answers[k]; else state.answers[k] = v; save(); },
      open,
      intim: {
        inline: true,
        marks: () => state.intim,
        setMark: (k, m) => { if (m) state.intim[k] = m; else delete state.intim[k]; save(); },
      },
      // «Сохранить» у данных рождения: в браузере гостя пишется и так, по вводу; кнопка — подтверждение
      save: () => { save(); alert(at('saved')); },
      // Подсказки города рождения — тот же адрес сервера, без входа
      geo: async (q) => (await api(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${lang}`)).places || [],
      lang,
    }) : null,
    state.gender && !state.joined ? joinBox() : null,
    state.gender ? btn : null,
    err,
  );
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
  nodes.push(h('h2', { class: 'caps plates__heading' }, at('resultsTitle')));
  nodes.push(result ? resultView(result, info.from.name, { ask: askNode() }) : h('p', { class: 'faint' }, at('guestResultWait', { name: info.from.name })));
  nodes.push(h('button', { type: 'button', class: 'btn btn--ghost btn--block anketa-edit', onclick: () => { mode = 'form'; draw(); scrollTo(0, 0); } }, at('guestEdit')));
  if (!state.joined) {
    nodes.push(h('section', { class: 'card anketa-cta' },
      h('p', { class: 'card__text' }, at('guestCta')),
      h('button', { type: 'button', class: 'btn btn--gold', onclick: () => { state.join = true; save(); mode = 'form'; draw(); requestAnimationFrame(() => page.querySelector('.anketa-join')?.scrollIntoView({ block: 'center' })); } }, at('guestJoin'))));
  }
  page.replaceChildren(...nodes);
}

function draw() {
  paintSide();
  if (mode === 'result') drawResult();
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
  if (state.id) {
    try {
      const r = await api(`/api/anketa/${token}/${state.id}`, { secret: state.secret, lang });
      result = r.result;
      state.joined = r.joined;
      state.intimAsked = r.intimAsked === true;
    } catch {
      Object.assign(state, { id: null, secret: null });
      mode = 'form';
    }
  }
  draw();
}

start();
