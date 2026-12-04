import { read, write, remove } from '../core/store.js';

/* ССЫЛКА-ПРИГЛАШЕНИЕ В ПАРУ И СЕМЬЮ (владелец 04.12.2026: «пару создать невозможно… делай и код, и ссылку, которую
   можно будет отправить, и человек нажмёт ссылку и сразу присоединится»).
   Ссылка: <сайт приложения>#join=КОД. Открыли — код запоминается на телефоне, адрес становится #/us («Совместные
   квесты»), экран сам входит по коду (screens/us/). Ещё не вошёл в аккаунт — код ждёт входа: после входа тот же экран.
   Код живёт на сервере 24 часа; на телефоне лежит не дольше — потом забывается. APK ссылки сам не ловит: она открывает
   сайт приложения, вход тот же, пара на сервере — и в APK она появится сама. */

const KEY = 'join';
const DAY_MS = 24 * 60 * 60 * 1000;
const APP_URL = 'https://presidenta.github.io/gsl-woman/';

// Проверка на компьютере (http://localhost) — ссылка на этот же стенд; иначе — сайт приложения (и из APK тоже)
const appUrl = () => (globalThis.location?.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(location.hostname)
  ? location.origin + location.pathname : APP_URL);

/** Ссылка для отправки: по ней второй человек сразу входит. */
export const linkOf = (code) => `${appUrl()}#join=${code}`;

/** Пришли по ссылке #join=КОД: запомнить код и открыть «Совместные квесты». */
export function takeJoinLink() {
  const params = new URLSearchParams(location.hash.replace(/^#\/?/, ''));
  const raw = params.get('join');
  if (!raw) return;
  const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (code) write(KEY, { code, at: Date.now() });
  history.replaceState(null, '', `${location.pathname}${location.search}#/us`);
}

/** Код, который ждёт входа (или null). Старше суток — забыт. */
export function pendingJoin() {
  const v = read(KEY, null);
  if (!v?.code) return null;
  if (Date.now() - (v.at || 0) > DAY_MS) { remove(KEY); return null; }
  return v.code;
}

export const clearJoin = () => remove(KEY);
