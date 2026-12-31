// Одно напоминание — одно уведомление (владелец 16.12.2026): работник, вид устройства, плашка вместо второго уведомления.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { deviceKind } from '../js/push/device.js';

const ROOT = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, ROOT), 'utf8');

const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 OPR/124.0';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

/** Работник в песочнице: windows — открытые окна; возвращает, что он показал, кому отдал и что подтвердил. */
async function push(data, { ua = WIN, windows = [] } = {}) {
  const on = {};
  const out = { notices: [], confirmed: [] };
  const self = {
    addEventListener: (type, fn) => { on[type] = fn; },
    clients: { matchAll: async () => windows },
    registration: {
      scope: 'https://presidenta.github.io/gsl-woman/',
      showNotification: async (title, opts) => { out.notices.push({ title, ...opts }); },
      pushManager: { getSubscription: async () => ({ endpoint: 'https://push.test/me' }) },
    },
  };
  vm.runInNewContext(read('sw.js'), {
    self, importScripts() {}, location: new URL('https://presidenta.github.io/gsl-woman/sw.js'), navigator: { userAgent: ua },
    fetch: async (url, o) => { out.confirmed.push({ url, body: JSON.parse(o.body) }); },
    MessageChannel, setTimeout, clearTimeout, URL, caches: {},
  });
  let work;
  on.push({ data: { json: () => data }, waitUntil: (p) => { work = p; } });
  await work;
  return out;
}

const remind = { kind: 'remind', key: 'gsl-woman:5:noon', title: '🔴 День', body: 'Как успехи?', target: '#/today' };
const windowThat = (answers, props = {}) => {
  const w = { focused: true, visibilityState: 'visible', got: [], ...props };
  w.postMessage = (msg, ports = []) => { w.got.push(msg); if (answers) ports[0]?.postMessage('shown'); };
  return w;
};

test('приложение закрыто: одно системное уведомление и подтверждение серверу с видом устройства', async () => {
  const r = await push(remind);
  assert.equal(r.notices.length, 1);
  assert.equal(r.confirmed.length, 1);
  assert.match(r.confirmed[0].url, /\/api\/push\/shown$/);
  assert.deepEqual(r.confirmed[0].body, { endpoint: 'https://push.test/me', key: 'gsl-woman:5:noon', device: 'computer' });
});

test('приложение перед человеком: плашка вместо системного уведомления, а не вместе с ним', async () => {
  const w = windowThat(true);
  const r = await push(remind, { windows: [w] });
  assert.equal(r.notices.length, 0);
  assert.equal(w.got.filter((m) => m.type === 'gsl-remind').length, 1);
  assert.equal(r.confirmed.length, 1);
});

test('окно не отвечает или не на переднем плане — системное уведомление', async () => {
  assert.equal((await push(remind, { windows: [windowThat(false)] })).notices.length, 1);
  const back = windowThat(true, { focused: false });
  assert.equal((await push(remind, { windows: [back] })).notices.length, 1);
  assert.equal(back.got.some((m) => m.type === 'gsl-remind'), false);
});

test('iPhone: всегда системное уведомление — без него Apple отключает подписку', async () => {
  const r = await push(remind, { ua: IPHONE, windows: [windowThat(true)] });
  assert.equal(r.notices.length, 1);
  assert.equal(r.confirmed[0].body.device, 'iphone');
});

test('сообщение пары — как раньше: системное уведомление, подтверждать нечего', async () => {
  const r = await push({ title: 'Анна', body: 'Привет' }, { windows: [windowThat(true)] });
  assert.equal(r.notices.length, 1);
  assert.equal(r.confirmed.length, 0);
});

test('адрес сервера в работнике — тот же, что в config.js', () => {
  const base = (s) => s.match(/'(https:\/\/[^']+\/genesisystem)'/)[1];
  assert.equal(base(read('sw.js')), base(read('js/config.js')));
});

test('вид устройства', () => {
  assert.equal(deviceKind({ userAgent: WIN }), 'computer');
  assert.equal(deviceKind({ userAgent: IPHONE }), 'iphone');
  assert.equal(deviceKind({ userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-S921B) Chrome/140.0 Mobile' }), 'android');
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15';
  assert.equal(deviceKind({ userAgent: mac, platform: 'MacIntel', maxTouchPoints: 5 }), 'ipad');
  assert.equal(deviceKind({ userAgent: mac, platform: 'MacIntel', maxTouchPoints: 0 }), 'computer');
});
