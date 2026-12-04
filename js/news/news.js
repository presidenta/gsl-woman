import { h, svg } from '../core/dom.js';
import { read, write, writeQuiet } from '../core/store.js';
import { toast } from '../ui/toast.js';
import { BELL_ICON, BELL_QUIET_ICON } from './bell.js';
import { anketaLang } from '../anketa/texts.js';
import { APP_NEWS } from './items.js';
import { nt } from './texts.js';

/* НОВОСТИ (владелец 02.12.2026: «раздел новости или уведомления: что разблокировано у человека, новинки — чтобы
   приходило в какой-то раздел сообщений; на виджеты, в уведомления»). Лента на телефоне: свои события (заработан
   ключ, открыт замок — от js/locks/) и новое в приложении (items.js). Живут в календаре: колокольчик на кружке с
   датой в шапке (непрочитанное — золотой, покачивается), лист календаря открывается новостями, календарь под ними
   свёрнут. Своё событие ещё и всплывает и, если уведомления разрешены, приходит уведомлением.
   В чат и на виджеты — следующим шагом. Стыковка в main.js: news.fromLocks в locks.onEvent, news.headerButton(). */

const KEY = 'news';
const SEEN = 'news-seen'; // id прочитанных
const MAX = 60;

/* Подключаемое снаружи (main.js), чтобы новости не зависели от чата и замков:
   setChat(fn)        — fn() → сколько непрочитанных сообщений в чате: колокольчик красный, и сверху ленты строка «Новые
                         сообщения в чате» со ссылкой (владелец 04.12.2026: «появились новости или сообщения в чате —
                         колокольчик красный»);
   setAction(name, fn) — кнопка у новости с act: name (у «Ты заработала ключ» — «Открыть ключом» → лист ключей). */
let chatUnread = () => 0;
export const setChat = (fn) => { chatUnread = fn; };
const actions = {};
export const setAction = (name, fn) => { actions[name] = fn; };

const own = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);
const seen = () => new Set(Array.isArray(read(SEEN, [])) ? read(SEEN, []) : []);

/** Вся лента: свои события и новости приложения, новые сверху. */
export function all() {
  const lang = anketaLang();
  const app = APP_NEWS.map((n) => ({ id: n.id, at: n.at, text: n.text[lang] || n.text.ru }));
  return [...own(), ...app].sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

export const unread = () => { const s = seen(); return all().filter((n) => !s.has(n.id)).length; };
const chatCount = () => { try { return Number(chatUnread()) || 0; } catch { return 0; } };

/** Своё событие в ленту (+ всплывает и уведомление, если разрешено). act — кнопка у новости (setAction). */
export function add(text, act = null) {
  const item = { id: `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, at: new Date().toISOString(), text, ...(act ? { act } : {}) };
  write(KEY, [item, ...own()].slice(0, MAX));
  if (!globalThis.document) return; // проверки (node): только лента
  toast({ title: text });
  notify(text);
}

function notify(text) {
  try {
    if (globalThis.Notification?.permission !== 'granted') return;
    navigator.serviceWorker?.ready.then((reg) => reg.showNotification(nt('title'), { body: text, icon: 'assets/icons/icon-192.png' })).catch(() => {});
  } catch { /* без уведомлений — лента и всплывашка остаются */ }
}

/** События ключей и замков (js/locks/data.js → onEvent). gender — для «заработала / заработал». recommend() — названия
    замков, которые подсказывает лист ключей (js/locks/recommend.js): та же подсказка приходит в новости (владелец
    04.12.2026: «рекомендуем открыть — это же должно приходить в новости»). */
export const fromLocks = (gender, recommend = () => []) => (e) => {
  if (e.kind === 'key') {
    let list = [];
    try { list = recommend() || []; } catch { /* без подсказки */ }
    const tip = list.length ? ` ${nt('recommend', { list: list.map((x) => `«${x}»`).join(', ') })}` : '';
    add(nt(gender === 'male' ? 'keyMan' : 'key') + tip, 'keys');
  }
  if (e.kind === 'opened') add(nt('opened', { title: e.title }));
};

/** Новости — верх листа календаря (js/cycle/ → setTop): { title, node }. Открыл — всё прочитано, колокольчик гаснет. */
export function block() {
  const list = all();
  writeQuiet(SEEN, list.map((n) => n.id));
  // Прочитал — колокольчик снова спокойный (если в чате ничего не ждёт)
  if (!chatCount()) document.querySelectorAll('.news-bell.is-unread').forEach((b) => b.replaceWith(svg(BELL_QUIET_ICON, 'news-bell')));
  return {
    title: nt('title'),
    node: h('div', { class: 'news' },
      // Непрочитанное в чате — первой строкой, со ссылкой (не хранится: сообщения прочитаны — строки нет)
      chatCount() ? h('a', { class: 'news__chat', href: '#/us' }, nt('chat', { n: chatCount() })) : null,
      list.length
        ? h('ul', { class: 'news__list' }, ...list.map((n) => h('li', { class: 'news__item' },
          h('p', { class: 'faint news__at' }, new Date(n.at).toLocaleDateString()),
          h('p', { class: 'card__text news__text' }, n.text),
          n.act && actions[n.act] ? h('button', { type: 'button', class: 'btn btn--small news__act', onclick: () => actions[n.act]() }, nt(`act.${n.act}`)) : null)))
        : chatCount() ? null : h('p', { class: 'card__text' }, nt('empty'))),
  };
}

/** Колокольчик на кружке календаря. Владелец 04.12.2026: спокойно — золотой контур, внутри тёмная пустота; есть
    непрочитанная новость или сообщение в чате — красный, залитый, звенит. Нажатие — сам кружок: открывается календарь
    с новостями сверху. Возвращает ту же кнопку. */
export function decorate(button) {
  if (!button) return button;
  const n = unread() + chatCount();
  button.append(n ? svg(BELL_ICON, 'news-bell is-unread') : svg(BELL_QUIET_ICON, 'news-bell'));
  if (n) button.setAttribute('aria-label', `${button.getAttribute('aria-label') || ''} · ${nt('open')}`);
  return button;
}
