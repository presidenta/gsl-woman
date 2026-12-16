import { request, current } from '../account/session.js';
import { state as permissionState } from '../reminders/permission.js';
import { deviceKind } from './device.js';

/* УВЕДОМЛЕНИЯ О НОВЫХ СООБЩЕНИЯХ — ДАЖЕ КОГДА ПРИЛОЖЕНИЕ ЗАКРЫТО (владелец 17.11.2026: «это важнее»).

   Человек разрешил уведомления (настройки → «Уведомления») — телефон подписывается на пуши сервера, и новое
   сообщение пары или семьи приходит сразу (сервер: circles/notify.js). Показывает его работник (sw.js, событие
   push), нажатие открывает «Мы».

   Телефон не грузит: никакого опроса в фоне — пуш приходит от службы телефона (Google, Apple) только когда
   сообщение есть. Подписка — своя у каждого браузера; сервер помнит, что она от GSL (звонки «Кванта» сюда не
   приходят), на каком виде устройства она и когда в ней открывали GSL: напоминание дня идёт в один браузер устройства.
   - Android, компьютер — в браузере и с экрана «Домой».
   - iPhone — только для GSL, поставленного на экран «Домой» (iOS 16.4+).
   - В APK (Android-приложение) пушей из браузера нет — сообщения видны при открытии, как раньше.

   ensure() зовётся при каждом запуске, возвращении и после разрешения: подписки нет — сделать; есть — сказать серверу,
   чья она и что GSL открыт здесь (не чаще раза в час). Ошибки молчат: уведомления — удобство, работа приложения от них не зависит. */

const AGAIN_MS = 60 * 60 * 1000;

function urlB64ToBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export const supported = () => 'serviceWorker' in navigator && 'PushManager' in globalThis && !globalThis.Capacitor?.isNativePlatform?.();

let running = null;
let told = { mark: '', at: 0 }; // что и когда сказали серверу — до закрытия страницы

export function ensure() {
  if (running) return running;
  running = (async () => {
    const session = current();
    if (!session?.token || !supported() || permissionState() !== 'granted') return false;
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { publicKey } = await request('/api/push/key');
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToBytes(publicKey) });
    }
    const json = sub.toJSON();
    const mark = `${session.userId || session.token.slice(-8)}|${json.endpoint}`;
    const same = told.mark === mark;
    if (same && Date.now() - told.at < AGAIN_MS) return true;
    try {
      await request('/api/push/subscribe', { body: { endpoint: json.endpoint, keys: json.keys, app: 'gsl', device: deviceKind() } });
    } catch (err) {
      if (same) return true; // подписка на сервере уже есть — не вышло только обновить время
      throw err;
    }
    told = { mark, at: Date.now() };
    return true;
  })().catch(() => false).finally(() => { running = null; });
  return running;
}
