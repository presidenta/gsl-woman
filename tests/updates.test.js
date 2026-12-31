// Новая версия не выдёргивает страницу посреди чтения (js/core/updates.js, сборка 400, владелец 27.12.2026: «должна быть
// открыта одна страница, я читаю что-то, оно спрыгивает»). Каждая проверка — на своей свежей копии модуля.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

let copy = 0;
async function page({ controller = {}, installing = null } = {}) {
  const on = {};
  const seen = { reloads: 0 };
  const reg = { installing, waiting: null, update: async () => {} };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { serviceWorker: {
    controller, addEventListener: (k, f) => { on[k] = f; }, register: async () => reg, getRegistration: async () => reg } } });
  globalThis.isSecureContext = true;
  globalThis.document = { addEventListener() {}, visibilityState: 'visible' };
  globalThis.location = { reload: () => { seen.reloads += 1; } };
  globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.fetch = async () => ({ text: async () => "self.GSL_VERSION = '2';" });
  globalThis.GSL_VERSION = '1';
  const m = await import(`../js/core/updates.js?copy=${copy += 1}`);
  m.register({});
  return { m, seen, arrived: () => on.controllerchange() };
}

test('Новая версия встала — страница, которую читают, не перезагружается; переход — на «Сегодня», один раз', async () => {
  const p = await page();
  p.m.atHome();
  assert.equal(p.seen.reloads, 0, 'новой версии нет — «Сегодня» просто открывается');
  p.arrived();
  assert.equal(p.seen.reloads, 0);
  p.m.atHome();
  assert.equal(p.seen.reloads, 1);
});

test('«Обновить» — сразу: и когда версия ставится, и когда уже встала; ставить нечего — позже не выдёргивает', async () => {
  const a = await page({ installing: {} });
  assert.equal((await a.m.checkNow()).result, 'updating');
  a.arrived();
  assert.equal(a.seen.reloads, 1);

  const b = await page();
  b.arrived();
  assert.equal((await b.m.checkNow()).result, 'updating');
  assert.equal(b.seen.reloads, 1);

  const c = await page();
  assert.equal((await c.m.checkNow()).result, 'newer');
  c.arrived();
  assert.equal(c.seen.reloads, 0);
});

test('Первая установка работника — не обновление, следующая — обновление', async () => {
  const p = await page({ controller: null });
  p.arrived();
  p.m.atHome();
  assert.equal(p.seen.reloads, 0);
  p.arrived(); // а вторая — уже обновление
  p.m.atHome();
  assert.equal(p.seen.reloads, 1);
});

test('Работник перезагружает только молчащее окно на экране; свёрнутое не трогает', async () => {
  const on = {};
  const moved = [];
  const win = (id, visibilityState) => ({ id, visibilityState, url: id, postMessage() { if (id === 'живое') on.message({ data: { type: 'gsl-alive' }, source: { id } }); }, navigate: async () => { moved.push(id); } });
  const self = { GSL_VERSION: '2', addEventListener: (k, f) => { on[k] = f; }, clients: { claim() {}, matchAll: async () => [win('живое', 'visible'), win('зависшее', 'visible'), win('свёрнутое', 'hidden')] } };
  vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), {
    self, importScripts() {}, location: new URL('https://presidenta.github.io/gsl-woman/sw.js'), navigator: { userAgent: '' }, URL,
    caches: { keys: async () => [] }, setTimeout: (f) => setTimeout(f, 0),
  });
  let done;
  on.activate({ waitUntil: (p) => { done = p; } });
  await done;
  assert.deepEqual(moved, ['зависшее']);
});
