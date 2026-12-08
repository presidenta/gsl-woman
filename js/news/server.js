import { read, write, fromServer } from '../core/store.js';
import { request, current } from '../account/session.js';
import { API_BASE } from '../config.js';

/* НОВОСТИ ОТ АДМИНИСТРАТОРА (README.md; сервер planner gsl/news/, админка — вкладка «Новости»). Владелец 08.12.2026:
   «администратор пишет новость для всех — анонс тренингов, встреч; фото, видео».

   Список приходит с сервера (своя часть и «для всех», последние 50) и лежит на телефоне (ключ news-server) — без
   сети лента та же. Спрашиваем при запуске, при возврате в приложение (не чаще раза в минуту) и когда человек
   открывает новости. Тот же список второй раз не пишется — экран не перерисовывается. Фото и видео — прямыми адресами
   сервера (без входа: адрес — случайный uuid); видео играет с докачкой. */

const KEY = 'news-server';
const PAUSE_MS = 60 * 1000;
let last = 0;
let busy = null;

/** Новости администратора с телефона: [{ id, at, title, body, link, media: [{ id, kind, w, h }] }]. */
export const items = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);

/** Адрес фото или видео новости. */
export const mediaUrl = (id) => `${API_BASE}/api/gsl/news/media/${encodeURIComponent(id)}`;

const slim = (n) => ({
  id: String(n.id), at: String(n.at), title: String(n.title || ''), body: String(n.body || ''), link: n.link || null,
  media: (Array.isArray(n.media) ? n.media : []).map((m) => ({ id: String(m.id), kind: m.kind === 'video' ? 'video' : 'photo', w: m.w || null, h: m.h || null })),
});

/** Спросить сервер. → новые id (которых раньше на телефоне не было) или [] — ничего нового / нет сети / не вошёл. */
export function refresh({ force = false } = {}) {
  if (!current()?.token) return Promise.resolve([]);
  if (busy) return busy;
  if (!force && Date.now() - last < PAUSE_MS) return Promise.resolve([]);
  busy = request('/api/gsl/news')
    .then((list) => {
      last = Date.now();
      if (!Array.isArray(list)) return [];
      const before = new Set(items().map((n) => n.id));
      const next = list.map(slim);
      fromServer(() => write(KEY, next));
      return next.filter((n) => !before.has(n.id)).map((n) => n.id);
    })
    .catch(() => []) // нет сети — лента с телефона
    .finally(() => { busy = null; });
  return busy;
}

/** Стыковка (main.js): спросить сейчас и при каждом возврате в приложение. onNew(ids) — пришло новое. */
export function start(onNew = () => {}) {
  const ask = (force) => refresh({ force }).then((ids) => { if (ids.length) onNew(ids); });
  ask(true);
  globalThis.document?.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ask(false); });
}
