import { API_BASE } from '../config.js';

/* ОДНО ПОСТОЯННОЕ СОЕДИНЕНИЕ С СЕРВЕРОМ (Server-Sent Events) — общее для кабинета взрослого (live.js) и ребёнка
   (kids/kid-store.js). Что делать с событием, решает тот, кто открыл: здесь только связь — свёрнуто, обрыв, повтор.

     path      — адрес потока;
     token()   — вход; нет входа — канал не открывается;
     onEvent(имя, данные);
     onState(открыт) — канал заработал или пропал: опрос запасной или обычный. */

const RETRY_MS = [1_000, 2_000, 5_000, 10_000, 30_000, 60_000];

export function createChannel({ path, token, onEvent, onState }) {
  let ctrl = null;      // открытое соединение (AbortController)
  let attempt = 0;
  let retryTimer = null;
  let stopped = true;

  const visible = () => globalThis.document?.visibilityState !== 'hidden';
  const signedIn = () => !!token();

  function closeNow() {
    clearTimeout(retryTimer);
    retryTimer = null;
    ctrl?.abort();
    ctrl = null;
    onState(false);
  }

  function retry() {
    onState(false);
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
      res = await fetch(API_BASE + path, { headers: { Authorization: `Bearer ${token()}`, Accept: 'text/event-stream' }, signal: mine.signal, cache: 'no-store' });
    } catch {
      if (ctrl === mine) { ctrl = null; retry(); }
      return;
    }
    if (!res.ok || !res.body) {
      if (ctrl === mine) ctrl = null;
      // Вход истёк или доступ закрыт — не стучимся: это решит экран входа; остальное — повтор
      if (res.status !== 401 && res.status !== 403) retry();
      else onState(false);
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
          if (name === 'ready') { attempt = 0; onState(true); }
          onEvent(name, data);
        }
      }
    } catch { /* обрыв или закрыли сами */ }
    if (ctrl === mine) { ctrl = null; retry(); }
  }

  /** Включить. Сам следит за видимостью окна и сетью. */
  function start() {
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
  function restart() {
    closeNow();
    attempt = 0;
    if (!stopped) open();
  }

  return { start, restart, isOpen: () => !!ctrl };
}
