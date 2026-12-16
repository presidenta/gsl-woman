import { read, write } from '../core/store.js';
import { buildPlan, noticeTitle, MARK } from './plan.js';
import { isApp } from '../native/native.js';
import { active as serverActive, settled } from './server.js';

/* ПОКАЗ НАПОМИНАНИЙ НА САМОМ УСТРОЙСТВЕ. Одно напоминание — одно уведомление (владелец 16.12.2026), поэтому:

   - сервер принял расписание (server.js) — напоминает только он. Приложение на экране — работник (sw.js) отдаёт
     пуш сюда, и показывается красная плашка со звуком ВМЕСТО системного уведомления; иначе — системное;
   - сервер недоступен или уведомления не разрешены — напоминаем сами, пока приложение живо: раз в 20 секунд смотрим
     расписание; на экране — плашка, свёрнуто — системное уведомление. */

const SENT_KEY = 'reminders-sent';
const TICK_MS = 20_000;
// Напоминание, пришедшееся на время, пока телефон спал, показываем не позже чем через 30 минут
const GRACE_MS = 30 * 60 * 1000;

let timer = null;
let onPush = null;

function sentKeys() {
  const list = read(SENT_KEY, []);
  return Array.isArray(list) ? list : [];
}

function markSent(key) {
  // Хранится последняя сотня: старые ключи уже никогда не совпадут — дни программы не повторяются
  write(SENT_KEY, [...sentKeys(), key].slice(-100));
}

async function systemNotice(item) {
  if (!('Notification' in globalThis) || Notification.permission !== 'granted') return false;
  const reg = await navigator.serviceWorker?.getRegistration();
  if (!reg) return false;
  // Как пуш с сервера (sw.js): красная метка, звук, вибрация, на экране до нажатия; тот же tag — двойного не будет
  await reg.showNotification(noticeTitle(item.title), {
    body: item.body,
    tag: item.key,
    renotify: true,
    requireInteraction: true,
    vibrate: [500, 200, 500, 200, 900],
    icon: 'assets/icons/icon-192.png',
    badge: 'assets/icons/badge-96.png',
    data: { target: item.target },
  });
  return true;
}

/**
 * Запустить. context() — свежие { settings, entries } на каждый шаг;
 * inApp(item) — показать плашку, когда приложение на экране.
 */
export function start({ context, inApp }) {
  stop();
  /* Пуш при открытом приложении (sw.js): плашка. Ответ работнику обязателен — без него он покажет системное уведомление */
  onPush = (e) => {
    if (e.data?.type !== 'gsl-remind') return;
    e.ports[0]?.postMessage('shown');
    const { key, title = '', body = '' } = e.data;
    if (key) markSent(key);
    inApp({ key, title: title.replace(`${MARK} `, ''), body });
  };
  navigator.serviceWorker?.addEventListener('message', onPush);
  const tick = async () => {
    // В приложении для Android напоминания ставит сам телефон (native/) — здесь молчим, чтобы не было двойных
    if (isApp()) return;
    await settled();
    const now = new Date();
    const items = buildPlan({ ...context(), now, since: new Date(now - GRACE_MS), days: 1 });
    for (const item of items) {
      if (new Date(item.at) > now || sentKeys().includes(item.key)) continue;
      markSent(item.key);
      if (serverActive()) continue; // придёт или уже пришло пушем
      if (document.visibilityState === 'visible') inApp(item);
      else await systemNotice(item).catch(() => inApp(item));
    }
  };
  timer = setInterval(tick, TICK_MS);
  document.addEventListener('visibilitychange', tick);
  tick();
  return stop;
}

export function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  if (onPush) navigator.serviceWorker?.removeEventListener('message', onPush);
  onPush = null;
}
