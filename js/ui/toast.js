import { h } from '../core/dom.js';

/* КОРОТКОЕ СООБЩЕНИЕ сверху экрана: «Сохранено», напоминание при открытом приложении.
   Исчезает само; нажатие закрывает сразу или выполняет действие (onClick). */

let host = null;

function ensureHost() {
  if (host && host.isConnected) return host;
  host = h('div', { class: 'toast-host', role: 'status', 'aria-live': 'polite' });
  document.body.append(host);
  return host;
}

/* Экран с обязательным вопросом ([data-quiet], «Какие у тебя сейчас отношения?») уведомления не закрывают: ждут ответа
   (01.01.2027). flushToasts — экран ушёл, показать отложенное. */
const waiting = [];
const quiet = () => Boolean(globalThis.document?.querySelector?.('[data-quiet]'));
export function flushToasts() {
  if (!quiet()) waiting.splice(0).forEach(toast);
}

/** tone: 'alert' — красная плашка (напоминание, reminders/reminders.css). */
export function toast(options) {
  if (quiet()) { waiting.push(options); return; }
  const { title, text, onClick, ms = 3200, tone } = options;
  const node = h('div', { class: tone === 'alert' ? 'toast toast--alert' : 'toast' },
    title ? h('div', { class: 'toast__title' }, title) : null,
    text ? h('div', { class: 'toast__text' }, text) : null,
  );
  const hide = () => {
    node.classList.remove('is-shown');
    setTimeout(() => node.remove(), 320);
  };
  node.addEventListener('click', () => {
    onClick?.();
    hide();
  });
  ensureHost().append(node);
  requestAnimationFrame(() => node.classList.add('is-shown'));
  setTimeout(hide, ms);
}
