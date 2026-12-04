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
// «Очистить» (владелец 05.12.2026: «чтобы новости обнулялись… кнопка „История“, где история всех новостей… очистить
// экран и история — отдельно»): время очистки; на экране — только новее него, в «Истории» — все
const CLEARED = 'news-cleared';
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

/** Новости — верх листа календаря (js/cycle/ → setTop): { title, node, actions }. Открыл — всё прочитано, колокольчик
    гаснет. actions — «История» и «Очистить» в шапке листа рядом с крестиком (владелец 05.12.2026). */
export function block() {
  const everything = all();
  writeQuiet(SEEN, everything.map((n) => n.id));
  // Прочитал — колокольчик снова спокойный (если в чате ничего не ждёт)
  if (!chatCount()) document.querySelectorAll('.news-bell.is-unread').forEach((b) => b.replaceWith(svg(BELL_QUIET_ICON, 'news-bell')));

  let history = false;
  const wrap = h('div', { class: 'news' });
  const historyBtn = h('button', { type: 'button', class: 'btn btn--small btn--ghost news__tool' });
  const clearBtn = h('button', { type: 'button', class: 'btn btn--small btn--ghost news__tool' }, nt('clear'));

  const row = (n) => h('li', { class: 'news__item' },
    h('p', { class: 'faint news__at' }, new Date(n.at).toLocaleDateString()),
    h('p', { class: 'card__text news__text' }, n.text),
    n.act && actions[n.act] ? h('button', { type: 'button', class: 'btn btn--small news__act', onclick: () => actions[n.act]() }, nt(`act.${n.act}`)) : null);

  const paint = () => {
    const list = history ? all() : fresh();
    historyBtn.textContent = history ? nt('back') : nt('history');
    // В «Истории» чистить нечего — она и есть всё; на экране новостей — когда есть что убрать
    clearBtn.hidden = history || !list.length;
    wrap.replaceChildren(...[
      history ? h('p', { class: 'caps news__mode' }, nt('historyTitle')) : null,
      // Непрочитанное в чате — первой строкой, со ссылкой (не хранится: сообщения прочитаны — строки нет)
      !history && chatCount() ? h('a', { class: 'news__chat', href: '#/us' }, nt('chat', { n: chatCount() })) : null,
      list.length
        ? h('ul', { class: 'news__list' }, ...list.map(row))
        : !history && chatCount() ? null : h('p', { class: 'card__text' }, nt(!history && cleared() ? 'cleared' : 'empty')),
    ].filter(Boolean));
  };
  historyBtn.addEventListener('click', () => { history = !history; paint(); });
  clearBtn.addEventListener('click', () => {
    clearScreen();
    paint();
    toast({ title: nt('clearedToast') });
  });
  paint();
  return { title: nt('title'), node: wrap, actions: [historyBtn, clearBtn] };
}

const cleared = () => read(CLEARED, null);

/** Что на экране новостей: новее последней очистки (без очистки — всё). «История» — all(). */
export function fresh() {
  const at = cleared();
  return at ? all().filter((n) => String(n.at) > at) : all();
}

/** Очистить экран новостей: история остаётся. Тихо — экран приложения перерисовывать незачем. */
export function clearScreen(now = new Date()) {
  writeQuiet(CLEARED, now.toISOString());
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
