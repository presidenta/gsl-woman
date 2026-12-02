import { h, svg } from '../core/dom.js';
import { read, write, writeQuiet } from '../core/store.js';
import { openSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { icons } from '../ui/icons.js';
import { anketaLang } from '../anketa/texts.js';
import { APP_NEWS } from './items.js';
import { nt } from './texts.js';

/* НОВОСТИ (владелец 02.12.2026: «раздел новости или уведомления: что разблокировано у человека, новинки — чтобы
   приходило в какой-то раздел сообщений; на виджеты, в уведомления»). Лента на телефоне: свои события (заработан
   ключ, открыт замок — от js/locks/) и новое в приложении (items.js). В шапке — колокольчик, есть непрочитанное —
   точка; нажал — лист «Новости». Своё событие ещё и всплывает и, если уведомления разрешены, приходит уведомлением.
   В чат и на виджеты — следующим шагом. Стыковка в main.js: news.fromLocks в locks.onEvent, news.headerButton(). */

const KEY = 'news';
const SEEN = 'news-seen'; // id прочитанных
const MAX = 60;

const own = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);
const seen = () => new Set(Array.isArray(read(SEEN, [])) ? read(SEEN, []) : []);

/** Вся лента: свои события и новости приложения, новые сверху. */
export function all() {
  const lang = anketaLang();
  const app = APP_NEWS.map((n) => ({ id: n.id, at: n.at, text: n.text[lang] || n.text.ru }));
  return [...own(), ...app].sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

export const unread = () => { const s = seen(); return all().filter((n) => !s.has(n.id)).length; };

/** Своё событие в ленту (+ всплывает и уведомление, если разрешено). */
export function add(text) {
  const item = { id: `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, at: new Date().toISOString(), text };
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

/** События ключей и замков (js/locks/data.js → onEvent). gender — для «заработала / заработал». */
export const fromLocks = (gender) => (e) => {
  if (e.kind === 'key') add(nt(gender === 'male' ? 'keyMan' : 'key'));
  if (e.kind === 'opened') add(nt('opened', { title: e.title }));
};

function openNews() {
  const list = all();
  writeQuiet(SEEN, list.map((n) => n.id)); // прочитано; колокольчик погаснет при следующей отрисовке
  openSheet({
    title: nt('title'),
    content: h('div', { class: 'news' },
      list.length
        ? h('ul', { class: 'news__list' }, ...list.map((n) => h('li', { class: 'news__item' },
          h('p', { class: 'faint news__at' }, new Date(n.at).toLocaleDateString()),
          h('p', { class: 'card__text news__text' }, n.text))))
        : h('p', { class: 'card__text' }, nt('empty'))),
  });
}

/** Колокольчик в шапке: есть непрочитанное — точка. */
export function headerButton() {
  const n = unread();
  return h('button', { type: 'button', class: 'icon-btn news-btn', 'aria-label': n ? nt('open') : nt('title'), onclick: openNews },
    svg(icons.bell), n ? h('span', { class: 'news-btn__dot' }) : null);
}
