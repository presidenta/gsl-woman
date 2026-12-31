// Синхронизация GSL Woman+ между устройствами (владелец, 13.11.2026). Подставной сервер ведёт себя как настоящий
// (planner/server/src/woman/sync.js): побеждает более поздний updatedAt, удаление — пометкой, курсор по номерам.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { read, write, clearAll } from '../js/core/store.js';
import * as sync from '../js/sync/sync.js';

let server;
function fakeServer() {
  const rows = new Map(); // `${user}/${kind}/${id}` → { kind, id, data, updatedAt, deletedAt, version }
  let version = 0;
  let user = 'u1';
  return {
    setUser(u) { user = u; },
    rows,
    async handle(path, { body } = {}) {
      if (path === '/api/woman/photos') return [];
      assert.equal(path, '/api/woman/sync');
      for (const ch of body.changes || []) {
        const key = `${user}/${ch.kind}/${ch.id}`;
        const old = rows.get(key);
        if (old && !(old.updatedAt < ch.updatedAt)) continue;
        rows.set(key, { user, kind: ch.kind, id: ch.id, data: ch.deletedAt ? null : ch.data, updatedAt: ch.updatedAt, deletedAt: ch.deletedAt || null, version: ++version });
      }
      const page = [...rows.values()].filter((r) => r.user === user && r.version > body.cursor).sort((a, b) => a.version - b.version);
      const cursor = page.reduce((m, r) => Math.max(m, r.version), body.cursor);
      return { cursor, changes: page.map(({ user: _u, version: _v, ...r }) => r), more: false, rejected: [] };
    },
  };
}

// «Другое устройство того же человека»: всё локальное стирается, вход тот же
function newDevice(userId = 'u1') {
  clearAll();
  write('account', { token: 't', userId });
}

beforeEach(() => {
  server = fakeServer();
  sync._useRequest((path, opts) => server.handle(path, opts));
  newDevice('u1');
});

const entry = (id, text, at = '2026-01-10T10:00:00.000Z') => ({ id, day: 1, kind: 'task', level: 'full', worked: text, createdAt: at, updatedAt: at });

test('заполнено на компьютере — на новом телефоне после входа всё на месте', async () => {
  write('entries', [entry('e1', 'Открыл дверь')]);
  write('love', { him: 'time', me: 'touch', children: [{ name: 'Маша', kind: 'touch' }], family: [] });
  write('settings', { onboarded: true, startDate: '2026-11-01', name: 'Аня' });
  write('morning', { '2026-11-13': true });
  await sync.now();
  assert.ok(server.rows.size >= 4, 'компьютер отправил всё на сервер');

  newDevice('u1');
  await sync.now();
  assert.equal(read('entries')[0].worked, 'Открыл дверь');
  assert.equal(read('love').children[0].name, 'Маша');
  assert.equal(read('settings').startDate, '2026-11-01');
  assert.deepEqual(read('morning'), { '2026-11-13': true });
});

test('пустой телефон с первыми настройками не затирает полный кабинет на сервере', async () => {
  write('love', { him: 'gifts', children: [], family: [] });
  write('settings', { onboarded: true, startDate: '2026-10-01' });
  await sync.now();

  newDevice('u1');
  write('settings', { onboarded: true, startDate: '2026-11-13' }); // телефон прошёл первый вход сам, до синхронизации
  await sync.now();
  assert.equal(read('settings').startDate, '2026-10-01', 'взято с сервера — там то, что вводили раньше');
  assert.equal(read('love').him, 'gifts');
});

test('правка и удаление на одном устройстве доходят до другого', async () => {
  write('goals', [{ id: 'g1', text: 'Море', done: false, createdAt: '2026-11-01T00:00:00.000Z' }]);
  write('entries', [entry('e1', 'раз'), entry('e2', 'два')]);
  await sync.now();

  // Телефон: правит цель и удаляет запись
  newDevice('u1');
  await sync.now();
  write('goals', [{ ...read('goals')[0], done: true }]);
  write('entries', read('entries').filter((e) => e.id !== 'e2'));
  await sync.now();

  // Компьютер (снова с нуля — как третье устройство): видит правку и удаление
  newDevice('u1');
  await sync.now();
  assert.equal(read('goals')[0].done, true);
  assert.deepEqual(read('entries').map((e) => e.id), ['e1']);
});

test('без сети правки копятся и уходят, когда связь появилась', async () => {
  await sync.now();
  sync._useRequest(async () => { const e = new Error('network'); e.code = 'network'; throw e; });
  write('entries', [entry('e9', 'офлайн')]);
  await sync.now();
  assert.equal(sync.status().pending, 1);
  assert.equal(sync.status().status, 'offline');

  sync._useRequest((path, opts) => server.handle(path, opts));
  await sync.now();
  assert.equal(sync.status().pending, 0);
  assert.ok([...server.rows.values()].some((r) => r.id === 'e9'));
});

test('на устройство вошла другая женщина — данные прежней убираются и в её кабинет не уходят', async () => {
  write('entries', [entry('e1', 'личное первой')]);
  await sync.now();

  write('account', { token: 't2', userId: 'u2' });
  server.setUser('u2');
  await sync.now();
  assert.deepEqual(read('entries'), [], 'у второй — пусто');
  assert.equal([...server.rows.values()].filter((r) => r.user === 'u2').length, 0, 'в кабинет второй ничего не ушло');
});

test('эхо своей записи с переставленными полями экран не будит; чужая правка — будит (27.12.2026)', async () => {
  const { subscribe } = await import('../js/core/store.js');
  await sync.now();
  // Сервер, как настоящий (jsonb), возвращает поля в своём порядке
  sync._useRequest(async (path, opts) => {
    const r = await server.handle(path, opts);
    if (r.changes) r.changes = r.changes.map((c) => ({ ...c, data: c.data && Object.fromEntries(Object.entries(c.data).reverse()) }));
    return r;
  });
  write('entries', [entry('e1', 'раз')]);
  let woke = 0;
  const off = subscribe((key) => { if (key === 'entries') woke += 1; });
  await sync.now();
  await sync.now();
  assert.equal(woke, 0, 'в открытом чате поле ввода теряло фокус');
  assert.equal(sync.status().pending, 0, 'и заново не отправляется');
  const row = server.rows.get('u1/entry/e1');
  server.rows.set('u1/entry/e1', { ...row, data: { ...row.data, worked: 'два' }, updatedAt: '2099-01-01T00:00:00.000Z', version: 1000 });
  await sync.now();
  assert.equal(woke, 1);
  assert.equal(read('entries')[0].worked, 'два');
  off();
});

test('календарь цикла: на новом телефоне её дни на месте; другой женщине на том же телефоне не видны (27.12.2026)', async () => {
  await sync.now();
  write('cycle', { days: ['2026-12-01', '2026-12-02'], cycle: 29 });
  write('events', { list: [{ md: '05-05', title: 'Свадьба' }] });
  write('bookmarks', { x: 1 });
  await sync.now();
  newDevice('u1');
  await sync.now();
  assert.deepEqual(read('cycle'), { days: ['2026-12-01', '2026-12-02'], cycle: 29 });
  assert.equal(read('events').list[0].title, 'Свадьба');

  write('bookmarks', { x: 1 });
  write('locks-day', '2026-12-27');
  write('account', { token: 't2', userId: 'u2' });
  server.setUser('u2');
  await sync.now();
  for (const key of ['cycle', 'events', 'bookmarks', 'locks-day']) assert.equal(read(key, null), null, key);
});

test('телефон обновился, а вида записей раньше не было: сервер главнее, своё не затирает чужим', async () => {
  await sync.now();
  write('cycle', { days: ['2026-12-01'], cycle: null });
  await sync.now();
  newDevice('u1');
  await sync.now();
  const s = read('sync');
  delete s.shadow.cycle; // как у телефона со старой сборкой
  write('sync', s);
  write('cycle', { days: ['2020-01-01'], cycle: null });
  await sync.now();
  await sync.now();
  assert.deepEqual(server.rows.get('u1/cycle/main').data.days, ['2026-12-01']);
});

const offline = async () => { const e = new Error('network'); e.code = 'network'; throw e; };
const online = (path, opts) => server.handle(path, opts);
const signIn = (id) => { write('account', { token: `t-${id}`, userId: id }); server.setUser(id); };
const rowsOf = (u) => [...server.rows.values()].filter((r) => r.user === u);

test('общий телефон: неотправленное прежней не стирается, чужой не видно, уходит, когда она снова вошла (28.12.2026)', async () => {
  await sync.now();
  sync._useRequest(offline);
  write('entries', [{ ...entry('e1', 'без связи', '2026-12-20T10:00:00.000Z'), photos: ['p1'] }]);
  write('waterlog', { '2026-12-20': true });
  assert.ok(await sync.beforeLogout() >= 2, 'сказать при выходе: не всё отправлено');

  sync._useRequest(online);
  signIn('u2');
  await sync.now();
  assert.deepEqual(read('entries'), [], 'второй — пусто');
  assert.equal(rowsOf('u2').length, 0, 'в кабинет второй ничего не ушло');
  assert.deepEqual(sync.parkedPhotoIds(), ['p1'], 'снимок к её записи не убирать');
  write('entries', [entry('e2', 'второй человек')]);
  await sync.now();

  // вернулась, но связь оборвалась на полпути — отложенное не пропало
  signIn('u1');
  sync._useRequest(offline);
  await sync.now();
  assert.deepEqual(read('entries'), [], 'записи второго убраны');
  sync._useRequest(online);
  await sync.now();
  assert.deepEqual(read('entries').map((e) => e.id), ['e1']);
  assert.deepEqual(read('waterlog'), { '2026-12-20': true });
  assert.ok(rowsOf('u1').some((r) => r.id === 'e1' && r.data.worked === 'без связи'), 'дошло до её кабинета');
  assert.deepEqual(rowsOf('u2').map((r) => r.id), ['e2'], 'у второго — только своё');
  assert.equal(read('sync-parked', null), null, 'откладывать больше нечего');
});

test('общий телефон: на другом устройстве правили позже — побеждает более поздняя правка, удаление доходит', async () => {
  write('entries', [entry('e1', 'старое'), entry('e2', 'удалю')]);
  await sync.now();
  sync._useRequest(offline);
  write('entries', [entry('e1', 'без связи')]);
  await sync.now();
  sync._useRequest(online);
  signIn('u2');
  await sync.now();
  const row = [...server.rows.values()].find((r) => r.user === 'u1' && r.id === 'e1');
  Object.assign(row, { data: entry('e1', 'позже, с компьютера'), updatedAt: '2099-01-01T00:00:00.000Z', version: 9999 });
  signIn('u1');
  await sync.now();
  assert.deepEqual(read('entries').map((e) => e.worked), ['позже, с компьютера']);
  assert.ok(rowsOf('u1').find((r) => r.id === 'e2').deletedAt);
});

test('первая сверка оборвалась — третьему человеку чужое не достаётся', async () => {
  await sync.now();
  signIn('u2');
  sync._useRequest(offline);
  await sync.now();
  write('entries', [entry('e5', 'второго')]);
  await sync.now();
  signIn('u3');
  sync._useRequest(online);
  await sync.now();
  assert.deepEqual(read('entries'), []);
  assert.equal(rowsOf('u3').length, 0);
  signIn('u2');
  await sync.now();
  assert.deepEqual(rowsOf('u2').map((r) => r.id), ['e5']);
});

test('вышла посреди обмена, вошёл другой — чужая пачка с его входом не уходит', async () => {
  await sync.now();
  write('entries', [entry('e7', 'первой')]);
  sync._useRequest(async (path, opts) => { const r = await server.handle(path, { ...opts, body: { ...opts?.body, changes: [] } }); signIn('u2'); return r; });
  write('goals', [{ id: 'g7', text: 'x', createdAt: '2026-12-01T00:00:00.000Z' }]);
  await sync.now();
  sync._useRequest(online);
  await sync.now();
  assert.equal(rowsOf('u2').length, 0);
});
