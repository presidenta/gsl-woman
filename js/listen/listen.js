import { h, svg } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import { read, writeQuiet } from '../core/store.js';
import { voice, langTag, oldApp, isNative, hasVoice, speakTag, openVoiceSettings } from './engine.js';
import { LT } from './texts.js';
import { isReading } from '../shortcut/bookmarks.js';

/* ЧТЕНИЕ ВСЛУХ (владелец 29.11.2026: «чтобы текст читал сам телефон: включил книжку и слушаешь»; «кнопку „Слушать“
   везде, где можно слушать, — можно банально не видеть»; «сразу и для компьютера, и для iPhone, и для Android»).
   - У каждой книги и главы с текстом (раскрывашка details) — золотая кнопка «Слушать» сразу под заголовком. Раздел без
     книг, но с текстом — одна кнопка в начале.
   - Читает по абзацам: звучащий подсвечен золотом, экран листает следом, свёрнутые главы раскрываются сами.
   - В книге стоит золотая лента закладки — чтение начинается с неё («с закладки»); «назад» — к началу.
   - Панель внизу: назад / пауза / вперёд по абзацам, скорость, стоп. Ушли с экрана — чтение останавливается.
   Голос — engine.js. Стыковка: main.js → listen.decorate(name, view) после каждой отрисовки экрана. */

const BLOCKS = 'p, li, h2, h3, h4, h5, h6, blockquote, summary, label, dt, dd';
// Не читать: кнопки и служебное (ленты закладок, значки, панель)
const SKIP = 'button, svg, script, style, [hidden], [aria-hidden="true"], .bm-ribbon, .bm-here, .listen-btn';
const MIN_TEXT = 120; // меньше — слушать нечего (одна строка)
const MAX_PIECE = 180; // голос читает кусками: длинную фразу Chrome на компьютере обрывает
const RATES = [1, 1.25, 1.5, 0.85];
const RATE_KEY = 'listenRate';

const view = () => document.getElementById('view');
const screenOf = () => location.hash.split('?')[0];

/** Свой текст блока: у заголовка книги или главы — только название; вложенные блоки читаются отдельно. */
function blockText(el) {
  let src = el;
  if (el.matches('summary')) src = el.querySelector('.plate__title, .help__folder-title') || el;
  const c = src.cloneNode(true);
  c.querySelectorAll(`${SKIP}, ${BLOCKS}`).forEach((n) => n.remove());
  return (c.textContent || '').replace(/\s+/g, ' ').trim();
}

/** Что читать в книге/главе/разделе: блоки по порядку, у каждого — свой текст. */
function blocksOf(scope) {
  return [...scope.querySelectorAll(BLOCKS)]
    .filter((b) => !b.closest(SKIP))
    .map((el) => ({ el, text: blockText(el) }))
    .filter((b) => /\p{L}/u.test(b.text));
}

/** Текст блока — кусками по фразам (не длиннее MAX_PIECE): голосу так надёжнее, а «вперёд» и подсветка — по блокам. */
export function pieces(text, max = MAX_PIECE) {
  const out = [];
  let buf = '';
  const push = (s) => {
    if (!s) return;
    if (buf && (buf + ' ' + s).length > max) { out.push(buf); buf = ''; }
    buf = buf ? `${buf} ${s}` : s;
  };
  // Конец фразы — знак и пробел за ним: «3.1» и «т.е.» не рвутся
  for (let s of text.split(/(?<=[.!?…]["»”')]*)\s+/)) {
    s = s.trim();
    while (s.length > max) { // одна длинная фраза — режем по запятой, иначе по пробелу
      let cut = s.lastIndexOf(', ', max);
      if (cut < max / 2) cut = s.lastIndexOf(' ', max);
      if (cut < 1) cut = max;
      push(s.slice(0, cut + 1).trim());
      s = s.slice(cut + 1).trim();
    }
    push(s);
  }
  if (buf) out.push(buf);
  return out;
}

/* ЧТЕНИЕ: одно на всё приложение. Место книги — номер раскрывашки на экране (-1 — весь раздел): экран перерисовался
   (отметили галочку) — книга находится снова, голос не прерывается. */
let now = null; // { screen, scopeIndex, title, blocks, items: [{ text, block }], at, paused, rate, bar, … }

const detailsOf = (v) => [...v.querySelectorAll('details')];
function scopeEl() {
  const v = view();
  if (!v || !now) return null;
  if (now.region >= 0) return v.querySelectorAll('[data-listen]')[now.region] || null; // отмеченный кусок экрана
  return now.scopeIndex < 0 ? v : detailsOf(v)[now.scopeIndex] || null;
}
/** Блоки книги — заново, если экран перерисован и прежние выпали со страницы. */
function blocks() {
  if (now.blocks.every((b) => b.el.isConnected)) return now.blocks;
  const scope = scopeEl();
  if (scope) {
    const fresh = blocksOf(scope);
    if (fresh.length === now.blocks.length) now.blocks = fresh;
  }
  return now.blocks;
}

function mark(blockIndex) {
  document.querySelectorAll('.listen-now').forEach((e) => e.classList.remove('listen-now'));
  const b = blocks()[blockIndex];
  if (!b?.el.isConnected) return;
  // Свёрнутые главы вокруг абзаца — раскрыть: читается то, что видно
  for (let d = b.el.parentElement?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true;
  b.el.classList.add('listen-now');
  const r = b.el.getBoundingClientRect();
  if (r.top < innerHeight * 0.15 || r.bottom > innerHeight * 0.6) {
    scrollTo({ top: r.top + scrollY - innerHeight * 0.25, behavior: 'smooth' });
  }
}

function say(from) {
  const T = LT();
  now.paused = false;
  now.at = from;
  paint();
  awake(true);
  voice().play(now.items.map((i) => i.text), from, {
    lang: langTag(getLang()),
    rate: now.rate,
    onIndex: (i) => {
      if (!now) return;
      const was = now.items[now.at]?.block;
      now.at = i;
      if (now.items[i].block !== was || !document.querySelector('.listen-now')) mark(now.items[i].block);
    },
    onEnd: () => stop(),
    // Своего голоса нет — читает запасной (украинский → русский): сказать об этом, чтение идёт
    onFallback: () => { if (now) { now.note = T.fallback; paint(); } },
    onError: (code) => {
      if (!now) return;
      now.paused = true;
      paint(code === 'no-voice' ? T.noVoice : T.failed, code === 'no-voice' && isNative());
      awake(false);
    },
  });
}

function pause() {
  if (!now) return;
  voice().stop();
  now.paused = true;
  paint();
  awake(false);
}

/** Соседний абзац: dir = -1 / +1 (в начало абзаца). */
function step(dir) {
  if (!now) return;
  const block = now.items[now.at]?.block ?? 0;
  const target = Math.min(Math.max(block + dir, 0), now.blocks.length - 1);
  const i = now.items.findIndex((it) => it.block === target);
  if (i >= 0) { voice().stop(); mark(target); say(i); }
}

function speed() {
  if (!now) return;
  now.rate = RATES[(RATES.indexOf(now.rate) + 1) % RATES.length];
  writeQuiet(RATE_KEY, now.rate);
  if (!now.paused) { voice().stop(); say(now.at); } else paint();
}

export function stop() {
  if (!now) return;
  voice().stop();
  now.bar.remove();
  document.querySelectorAll('.listen-now').forEach((e) => e.classList.remove('listen-now'));
  now = null;
  awake(false);
}

/* Экран не гаснет, пока читает голос браузера (iPhone и браузеры молчат, когда экран погас). В приложении для Android
   родной голос читает и при погасшем экране — там экран не держим. */
let lock = null;
async function awake(on) {
  try {
    if (on && !lock && !isNative() && document.visibilityState === 'visible') lock = await navigator.wakeLock?.request('screen');
    if (!on && lock) { const l = lock; lock = null; await l.release(); }
  } catch { lock = null; }
}
globalThis.document?.addEventListener('visibilitychange', () => { if (now && !now.paused) awake(true); });

/** Панель внизу: что читаем + кнопки. message — что-то пошло не так (и в приложении — «Открыть настройки»). */
function paint(message = '', settingsLink = false) {
  const T = LT();
  if (!message && now.note) message = now.note; // постоянная подсказка (запасной голос) — пока идёт чтение
  const btn = (cls, icon, label, onclick) => h('button', { type: 'button', class: `listen-bar__btn ${cls}`, 'aria-label': label, title: label, onclick }, svg(icon));
  now.bar.replaceChildren(...[ // пустые части (нет сообщения) — не рисовать
    h('div', { class: 'listen-bar__head' },
      svg(icons.headphones, 'listen-bar__icon'),
      h('span', { class: 'listen-bar__title' }, now.title),
      btn('listen-bar__stop', icons.close, T.stop, stop)),
    message ? h('p', { class: 'listen-bar__note' }, message,
      settingsLink ? h('button', { type: 'button', class: 'listen-bar__link', onclick: openVoiceSettings }, T.openSettings) : null) : null,
    h('div', { class: 'listen-bar__ctrls' },
      btn('', icons.skipBack, T.prev, () => step(-1)),
      btn('listen-bar__main', now.paused ? icons.play : icons.pause, now.paused ? T.play : T.pause, () => (now.paused ? say(now.at) : pause())),
      btn('', icons.skipFwd, T.next, () => step(1)),
      h('button', { type: 'button', class: 'listen-bar__btn listen-bar__rate', 'aria-label': T.speed, title: T.speed, onclick: speed },
        `${String(now.rate).replace('.', ',')}×`)),
  ].filter(Boolean));
}

/** Нажали «Слушать»: читать книгу (главу, раздел) — с закладки, если в ней стоит лента. */
function start(scope, title) {
  const T = LT();
  stop();
  const list = blocksOf(scope);
  if (!list.length) return;
  const items = list.flatMap((b, i) => pieces(b.text).map((text) => ({ text, block: i })));
  // Лента закладки висит на блоке (или на заголовке главы) — чтение с этого места
  const ribbon = scope.querySelector('.bm-ribbon')?.parentElement;
  const markAt = ribbon ? list.findIndex((b) => b.el === ribbon) : -1;
  const from = markAt > 0 ? items.findIndex((it) => it.block === markAt) : 0;
  const rate = RATES.includes(read(RATE_KEY, 1)) ? read(RATE_KEY, 1) : 1;
  const v = view();
  now = {
    screen: screenOf(), scopeIndex: scope === v ? -1 : detailsOf(v).indexOf(scope),
    region: scope.matches?.('[data-listen]') ? [...v.querySelectorAll('[data-listen]')].indexOf(scope) : -1,
    title: markAt > 0 ? `${title} · ${T.fromMark}` : title,
    blocks: list, items, at: from, paused: false, rate,
    bar: h('div', { class: 'listen-bar', role: 'region', 'aria-label': T.bar }),
  };
  document.body.append(now.bar);
  if (!voice().ok) { now.paused = true; paint(oldApp() ? T.oldApp : T.noSpeech); return; }
  const tag = langTag(getLang());
  // Голоса языка нет и запасного тоже — пробуем всё равно и подсказываем; есть запасной — say() скажет об этом сам
  if (!isNative() && !hasVoice(tag) && !speakTag(tag).fallback) { say(from); paint(T.noVoice); return; }
  say(from);
}

const titleOf = (d) => blockText(d.querySelector(':scope > summary') || d);
const button = (scope, title, cls = '') => {
  const T = LT();
  return h('button', { type: 'button', class: `listen-btn ${cls}`.trim(), onclick: () => start(scope, title) },
    svg(icons.headphones), h('span', {}, T.listen));
};
const enough = (scope) => (scope.textContent || '').replace(/\s+/g, ' ').length >= MIN_TEXT; // быстро: экран рисуется часто

/** Кнопки у каждой книги и главы внутри места чтения (весь экран или отмеченный кусок). */
function decorateScope(scope) {
  for (const d of detailsOf(scope)) {
    const head = d.querySelector(':scope > summary');
    if (!head || d.querySelector(':scope > .listen-btn') || !enough(d)) continue;
    head.after(button(d, titleOf(d), d.matches('.plate') ? '' : 'listen-btn--chapter'));
  }
}

/* Места для чтения на экранах «не для чтения» (владелец 04.12.2026: «слушать не работает в новых разделах»): у «Мы» — чат
   и дела, но вкладка «Анкеты» пары — текст. Такой кусок помечается атрибутом data-listen — у него свои кнопки, а одна
   «Слушать» в начале куска читает его целиком, если книг-раскрывашек в нём нет. */
const REGION = '[data-listen]';

let lastName = '';
/** Каждая отрисовка экрана: в разделах для чтения — кнопки «Слушать»; ушли с экрана — чтение остановить. */
export function decorate(name, v) {
  lastName = name;
  const regions = v ? [...v.querySelectorAll(REGION)] : [];
  // Разделы для чтения — те же, где закладки: все, кроме дел дня, дневника, настроек и т. п. (shortcut/bookmarks.js →
  // isReading). Новый раздел получает «Слушать» сам (владелец 29.11.2026).
  if (now && (now.screen !== screenOf() || (!isReading(name) && !regions.length))) stop();
  if (!v) return;
  if (!isReading(name)) {
    for (const r of regions) {
      decorateScope(r);
      if (!r.querySelector(':scope > .listen-btn') && enough(r)) r.prepend(button(r, blockText(r.querySelector('h1, h2, h3') || r) || LT().bar, 'listen-btn--screen'));
    }
    if (now && regions.length) mark(now.items[now.at]?.block ?? 0);
    return;
  }
  decorateScope(v);
  // Раздел без книг, но с текстом — одна кнопка в начале (после «Продолжить с закладки»)
  if (!v.querySelector('details > .listen-btn') && !v.querySelector(':scope > .listen-btn') && enough(v)) {
    const title = blockText(v.querySelector('.screen-title') || v.querySelector('h1, h2') || v) || LT().bar;
    const after = v.querySelector(':scope > .bm-here');
    const b = button(v, title, 'listen-btn--screen');
    if (after) after.after(b); else v.prepend(b);
  }
  if (now) mark(now.items[now.at]?.block ?? 0); // экран перерисован — подсветка снова на звучащем абзаце
}

/* Текст, который приходит позже отрисовки (Human Design считается после загрузки астрономии): модуль, дописавший текст,
   шлёт событие «gsl:content» — кнопки расставляются заново на том же экране. Без него у такой карты кнопки не было. */
export const CONTENT_EVENT = 'gsl:content';
globalThis.document?.addEventListener(CONTENT_EVENT, () => { if (lastName) decorate(lastName, view()); });
