/* РАБОТНИК: приложение целиком в кэше — открывается без интернета; уведомления открывают нужный экран.

   Номер сборки — в version.js, список файлов — в files.js (его пишет `npm run files`, руками не править).
   Браузер сверяет sw.js и подключённые им файлы при каждом открытии, поэтому новый номер в version.js
   и есть сигнал «вышла новая версия».

   Адрес presidenta.github.io общий с «Кванта» и спортом, и хранилище кэшей у всех одно: чистим ТОЛЬКО
   свои запасы — с приставкой gsl-woman- (та же, что CACHE_PREFIX в js/config.js; работник не модуль и
   импортировать её не может). */

/* 128: тот же работник; строка добавлена, чтобы изменился сам sw.js — браузер перепроверяет его при каждом открытии. */
importScripts('./version.js', './files.js');

const PREFIX = 'gsl-woman-';
const CACHE = PREFIX + self.GSL_VERSION;

/* Файлы кладём по одному, а не addAll: один недоехавший файл не отменяет всю установку — он докачается
   при первом запросе. cache: 'reload' — мимо HTTP-кэша браузера, иначе новая версия могла бы сложить
   себе вчерашние файлы.
   Адрес качаем с ?v=НОМЕР_СБОРКИ, а в запас кладём под обычным: раздача сайта (CDN) после выкладки ещё минуты
   отдаёт часть файлов прежними, и кэш новой версии выходил смесью старых и новых модулей — приложение не
   запускалось (18.11.2026). Адрес с номером для раздачи новый, значит, берётся с самого сайта. */
const bust = (url) => url + (url.includes('?') ? '&' : '?') + 'v=' + self.GSL_VERSION;

/* ОБНОВЛЕНИЕ БЕЗ ЗАВИСАНИЙ (владелец 04.12.2026: «на компьютере обновление зависло, версия не обновилась — исправь»).
   Было: все 650 файлов (10 МБ) разом, без предела ожидания — один повисший запрос держал обновление бесконечно.
   Стало:
   - неизменённые файлы переносятся из прежней копии на устройстве: отпечаток содержимого (files.js GSL_HASHES) тот
     же — файл тот же, байт в байт; качаются только новые и изменённые (обычно несколько файлов);
   - у каждой загрузки предел ожидания (TIMEOUT) и одна повторная попытка;
   - одновременно — не больше LANES загрузок.
   Копия новой версии по-прежнему собирается целиком и отдельно от старой — смеси версий нет. Что не скачалось,
   докачается при первом запросе (fetch ниже) и в следующий раз будет скачано заново (в HASHES_KEY его нет). */
const HASHES_KEY = './__hashes.json'; // отпечатки того, что реально лежит в копии
const TIMEOUT = 25000;
const LANES = 8;

async function download(url) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
    try {
      const res = await fetch(new Request(bust(url), { cache: 'reload', signal: ctrl.signal }));
      if (res.ok) return res;
    } catch { /* повисло или нет сети — ещё раз */ } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`не скачался ${url}`);
}

/** Прежняя копия с отпечатками — самая свежая из своих (номер сборки в имени). */
async function previous() {
  const keys = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE)
    .sort((a, b) => Number(b.slice(PREFIX.length)) - Number(a.slice(PREFIX.length)));
  for (const key of keys) {
    const cache = await caches.open(key);
    const res = await cache.match(HASHES_KEY);
    if (res) return { cache, hashes: await res.json().catch(() => ({})) };
  }
  return null;
}

async function stockAll() {
  const cache = await caches.open(CACHE);
  const prev = await previous();
  const want = self.GSL_HASHES || {};
  const have = {};
  const queue = [...self.GSL_FILES];
  const one = async (url) => {
    const hash = want[url];
    if (hash && prev && prev.hashes[url] === hash) {
      const old = await prev.cache.match(url);
      if (old) { await cache.put(url, old); have[url] = hash; return; }
    }
    await cache.put(new Request(url), await download(url));
    if (hash) have[url] = hash;
  };
  const lane = async () => {
    while (queue.length) {
      const url = queue.shift();
      try { await one(url); } catch { /* докачается при первом запросе */ }
    }
  };
  await Promise.all(Array.from({ length: LANES }, lane));
  await cache.put(HASHES_KEY, new Response(JSON.stringify(have), { headers: { 'Content-Type': 'application/json' } }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(stockAll());
  self.skipWaiting();
});

/* Окно, в котором приложение «зависло» (модули не загрузились из испорченного кэша, кнопки не отвечают), само себя
   не обновит: страница мертва, перезагружать некому. Поэтому новый работник после установки «окликает» все окна:
   живая страница отвечает (js/core/updates.js) и перейдёт на новую версию сама; не ответила за 4 секунды —
   перезагружаем окно принудительно, уже на чистом кэше. Только окна на экране: свёрнутое браузер усыпляет, оно молчит,
   хотя живо, — и вкладка, где человек читал, открывалась бы заново (27.12.2026). */
const alive = new Set();
self.addEventListener('message', (event) => {
  if (event.data?.type === 'gsl-alive' && event.source?.id) alive.add(event.source.id);
});

async function reviveDead() {
  const windows = (await self.clients.matchAll({ type: 'window' })).filter((w) => w.visibilityState === 'visible');
  windows.forEach((w) => w.postMessage({ type: 'gsl-ping' }));
  await new Promise((r) => setTimeout(r, 4000));
  for (const w of windows) if (!alive.has(w.id)) await w.navigate(w.url).catch(() => {});
  alive.clear();
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(reviveDead),
  );
});

/* Сначала кэш, потом сеть. Все файлы одной версии лежат вместе, и страница никогда не смешивает новый
   index.html со старыми модулями. Обновление приходит целиком — через новую версию работника. */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  // «Обновить» спрашивает номер версии у сайта напрямую (core/updates.js) — мимо кэша и в кэш не кладём
  if (url.searchParams.has('fresh')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      return (await cache.match('./index.html')) || (await cache.match('./')) || fetch(req);
    }
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  })());
});

/* ОДНО НАПОМИНАНИЕ — ОДНО УВЕДОМЛЕНИЕ (владелец 16.12.2026; сервер: planner server/src/gsl/reminders/).
   Сервер шлёт напоминание в один браузер устройства и ждёт подтверждения: не пришло за минуту — шлёт в другой.
   Адрес сервера — тот же, что API_BASE в js/config.js (работник не модуль; сверяет tests/one-reminder.test.js). */
const API = location.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(location.hostname)
  ? 'http://localhost:8580' : 'https://game.coreviaflow.com/genesisystem';

function deviceOf(ua) {
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPod/i.test(ua)) return 'iphone';
  return /iPad/i.test(ua) ? 'ipad' : 'computer';
}

async function confirmShown(key) {
  const sub = await self.registration.pushManager.getSubscription();
  if (!sub || !key) return;
  await fetch(`${API}/api/push/shown`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint: sub.endpoint, key, device: deviceOf(navigator.userAgent) }),
  });
}

/* Приложение открыто перед человеком — оно покажет красную плашку со звуком вместо системного уведомления
   (js/reminders/local.js). Не ответило за полторы секунды — уведомление покажет работник. На iPhone, iPad и в Safari
   всегда работник: там пуш без системного уведомления отключает подписку. */
async function shownInApp(data) {
  const ua = navigator.userAgent;
  if (/AppleWebKit/.test(ua) && !/Chrome\//.test(ua)) return false;
  const windows = await self.clients.matchAll({ type: 'window' });
  const front = windows.find((w) => w.focused && w.visibilityState === 'visible');
  if (!front) return false;
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const done = (shown) => { port1.close(); resolve(shown); };
    port1.onmessage = () => done(true);
    setTimeout(() => done(false), 1500);
    front.postMessage({ type: 'gsl-remind', key: data.key, title: data.title, body: data.body }, [port2]);
  });
}

/* ПУШ С СЕРВЕРА — новое сообщение пары или семьи (js/push/, сервер circles/notify.js, 17.11.2026) и напоминание дня
   (js/reminders/server.js, сервер push.js — 25.11.2026). Показываем каждый
   пуш обязательно: браузер, получивший пуш без уведомления, отзывает подписку (кроме напоминания при открытом
   приложении — shownInApp). Нажатие — «Мы» (ниже, notificationclick). */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  // Напоминание по расписанию (kind: 'remind', js/reminders/server.js, 25.11.2026) — как будильник: со звуком и вибрацией
  // и на экране до нажатия. Звук задаёт телефон (на iPhone — звук уведомлений, если он включён для GSL в настройках).
  const remind = data.kind === 'remind';
  // Открытое приложение сверяется сразу, не дожидаясь своего круга опроса (js/circles/: wake) — сообщение видно мгновенно
  self.clients.matchAll({ type: 'window' }).then((ws) => ws.forEach((w) => w.postMessage({ type: 'gsl-push', kind: data.kind || 'msg' }))).catch(() => {});
  const notify = () => self.registration.showNotification(data.title || 'GSL', {
    body: data.body || '',
    tag: data.key || 'gsl-msg',
    renotify: true,
    silent: false,
    ...(remind ? { requireInteraction: true, vibrate: [500, 200, 500, 200, 900] } : {}),
    icon: './assets/icons/icon-192.png',
    badge: './assets/icons/badge-96.png',
    data: { target: data.target || (remind ? '#/today' : '#/us') },
  });
  event.waitUntil(remind ? (async () => {
    if (!(await shownInApp(data).catch(() => false))) await notify();
    await confirmShown(data.key).catch(() => {});
  })() : notify());
});

/* Нажатие на уведомление: есть открытое окно приложения — переводим его на нужный экран, нет — открываем. */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.target || '#/today';
  const url = new URL(target, self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const own = windows.find((w) => w.url.startsWith(self.registration.scope));
    if (own) {
      await own.focus();
      return own.navigate(url).catch(() => {});
    }
    return self.clients.openWindow(url);
  })());
});
