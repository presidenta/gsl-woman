import { API_BASE } from '../config.js';
import { current } from '../account/session.js';
import * as circles from '../circles/circles.js';

/* ЖИВОЙ КАНАЛ (владелец 05.12.2026: «уровень Telegram… как в Facebook, Telegram, WhatsApp… десятки тысяч одновременно»).
   Как у больших мессенджеров: пока приложение открыто, у него одно постоянное соединение с сервером, и сервер сам
   говорит «в паре новое» — телефон не спрашивает по таймеру. Сообщения по каналу не ходят: только «где новое и до
   какого номера»; приложение дочитывает обменом с номера, на котором остановилось (circles.pullOne), поэтому
   пропущенный сигнал ничего не теряет. Сервер: planner/server/src/live/ (GET /api/gsl/live, Server-Sent Events).

   Батарея и сервер: приложение свёрнуто — канал закрыт (новое тогда приносит пуш); открыли — канал снова, и одна
   сверка догоняет пропущенное. Обрыв — переподключение с растущей паузой и случайным разбросом (1 с … 60 с), чтобы
   после сбоя сервера десятки тысяч телефонов не постучались в одну секунду. Канал открыт — опрос только запасной,
   раз в 5 минут (circles.setLive); канала нет — обычный опрос, как раньше. */

const PATH = '/api/gsl/live';
const RETRY_MS = [1_000, 2_000, 5_000, 10_000, 30_000, 60_000];

let ctrl = null;      // открытое соединение (AbortController)
let attempt = 0;
let retryTimer = null;
let stopped = true;

const visible = () => globalThis.document?.visibilityState !== 'hidden';
const signedIn = () => !!current()?.token;

function onEvent(name, data) {
  if (name === 'ready') { attempt = 0; circles.setLive(true); circles.refresh().catch(() => {}); return; }
  if (name === 'circle' && data?.c) { circles.pullOne(data.c, data.v).catch(() => {}); return; }
  if (name === 'circles' || name === 'resync') circles.refresh().catch(() => {});
}

function closeNow() {
  clearTimeout(retryTimer);
  retryTimer = null;
  ctrl?.abort();
  ctrl = null;
  circles.setLive(false);
}

function retry() {
  circles.setLive(false);
  if (stopped || !visible() || !signedIn()) return;
  const base = RETRY_MS[Math.min(attempt++, RETRY_MS.length - 1)];
  clearTimeout(retryTimer);
  retryTimer = setTimeout(open, base * (0.5 + Math.random()));
}

async function open() {
  retryTimer = null;
  if (stopped || ctrl || !visible() || !signedIn()) return;
  const mine = new AbortController();
  ctrl = mine;
  let res;
  try {
    res = await fetch(API_BASE + PATH, { headers: { Authorization: `Bearer ${current().token}`, Accept: 'text/event-stream' }, signal: mine.signal, cache: 'no-store' });
  } catch {
    if (ctrl === mine) { ctrl = null; retry(); }
    return;
  }
  if (!res.ok || !res.body) {
    if (ctrl === mine) ctrl = null;
    // Вход истёк или доступ закрыт — не стучимся: это решит экран входа; остальное — повтор
    if (res.status !== 401 && res.status !== 403) retry();
    else circles.setLive(false);
    return;
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const block = buf.slice(0, i);
        buf = buf.slice(i + 2);
        const name = /^event: (.+)$/m.exec(block)?.[1];
        if (!name) continue; // ': ping' — тишина, канал жив
        let data = null;
        try { data = JSON.parse(/^data: (.+)$/m.exec(block)?.[1] || 'null'); } catch { data = null; }
        onEvent(name, data);
      }
    }
  } catch { /* обрыв или закрыли сами */ }
  if (ctrl === mine) { ctrl = null; retry(); }
}

/** Включить: при входе и старте приложения (main.js). Сам следит за видимостью окна и сетью. */
export function start() {
  if (!stopped) return;
  stopped = false;
  globalThis.document?.addEventListener('visibilitychange', () => {
    if (visible()) { attempt = 0; open(); } else closeNow();
  });
  globalThis.addEventListener?.('online', () => { attempt = 0; if (!ctrl) open(); });
  globalThis.addEventListener?.('offline', closeNow);
  open();
}

/** Сессия сменилась (вход, выход) — переоткрыть канал своим входом. */
export function restart() {
  closeNow();
  attempt = 0;
  if (!stopped) open();
}

/** Для проверок: открыт ли канал. */
export const isOpen = () => !!ctrl;
