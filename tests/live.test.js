// Живые блоки и учёт прочитанного (js/ui/live.js, core/store.js): экран не перерисовывается целиком ради чужих данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as store from '../js/core/store.js';
import { liveList, watching } from '../js/ui/live.js';

const mem = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } };
};
store._useBackend(mem());
const tick = () => new Promise((r) => setTimeout(r, 20));

test('Хранилище запоминает, какие ключи прочитал блок; вложенный блок — свои, действие — никаких', () => {
  store.write('a', 1);
  store.write('b', 2);
  store.write('c', 3);
  const outer = store.track(() => {
    store.read('a');
    const inner = store.track(() => store.read('b'));
    assert.deepEqual([...inner.keys], ['b']);
    store.untracked(() => store.read('c'));
  });
  assert.deepEqual([...outer.keys], ['a']);
  // вне блока ничего не записывается и ничего не ломается
  assert.equal(store.read('a'), 1);
});

/* Минимальная замена списка: хватает того, что трогает liveList (childNodes, insertBefore, remove, isConnected) */
function fakeList() {
  const list = { childNodes: [], isConnected: true };
  list.insertBefore = (node, ref) => {
    const at = node.parent === list ? list.childNodes.indexOf(node) : -1;
    if (at >= 0) list.childNodes.splice(at, 1);
    const i = ref ? list.childNodes.indexOf(ref) : list.childNodes.length;
    list.childNodes.splice(i, 0, node);
    node.parent = list;
  };
  return list;
}
const row = (key, sig, log) => ({ key, sig, make: () => { log.push(key); const n = { key, sig, parent: null }; n.remove = () => { const i = n.parent?.childNodes.indexOf(n); if (i >= 0) n.parent.childNodes.splice(i, 1); n.parent = null; }; return n; } });

test('Список: неизменившаяся строка остаётся тем же узлом, новая добавляется, пропавшая уходит, порядок верен', async () => {
  store.write('msgs', ['m1', 'm2']);
  const list = fakeList();
  const built = [];
  liveList(list, () => store.read('msgs', []).map((id) => row(id, id === 'm2' ? `v${store.read('ver', 0)}` : '', built)));
  assert.deepEqual(list.childNodes.map((n) => n.key), ['m1', 'm2']);
  const [first, second] = list.childNodes;
  assert.ok(watching('msgs') && watching('ver'), 'ключи списка известны — экран не нужно перерисовывать');
  assert.equal(watching('other'), false);

  store.write('msgs', ['m1', 'm2', 'm3']);
  await tick();
  assert.deepEqual(list.childNodes.map((n) => n.key), ['m1', 'm2', 'm3']);
  assert.equal(list.childNodes[0], first, 'm1 — тот же узел');
  assert.equal(list.childNodes[1], second, 'm2 — тот же узел');
  assert.deepEqual(built, ['m1', 'm2', 'm3'], 'построена только новая строка');

  store.write('ver', 1); // подпись m2 изменилась — только она пересобирается
  await tick();
  assert.equal(list.childNodes[0], first);
  assert.notEqual(list.childNodes[1], second);
  assert.deepEqual(built, ['m1', 'm2', 'm3', 'm2']);

  store.write('msgs', ['m3', 'm1']); // m2 ушла, порядок изменился
  await tick();
  assert.deepEqual(list.childNodes.map((n) => n.key), ['m3', 'm1']);
  assert.equal(list.childNodes[1], first);
});

test('Блок, убранный с экрана, не обновляется и снимается с учёта', async () => {
  store.write('gone', 1);
  const list = fakeList();
  const built = [];
  liveList(list, () => [row(`g${store.read('gone')}`, '', built)]);
  list.isConnected = false;
  store.write('gone', 2);
  await tick();
  assert.deepEqual(built, ['g1']);
});

test('Экран соединён с живыми блоками одним правилом (main.js)', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.ok(main.includes("import { live as liveBlock, watching } from './ui/live.js'"), 'main.js спрашивает живые блоки');
  assert.ok(/if \(!screenReads && watching\(key\)\) return;/.test(main), 'ключ читает только живой блок — экран не трогаем');
  assert.ok(!main.includes('userBusy'), '«занят ли человек» — общий модуль core/busy.js');
  assert.ok(/untracked\(\(\) => \{\s*pace\.apply\(\);/.test(main), 'действия (pace, cycle, together) не считаются чтением экрана');
});

test('Список контуров не хранит номер версии: он растёт с каждым сообщением и будил бы весь экран', () => {
  const src = readFileSync(new URL('../js/circles/circles.js', import.meta.url), 'utf8');
  assert.ok(/list: list\.map\(\(\{ version, \.\.\.circle \}\) => circle\)/.test(src));
});

test('Лента чата — живой список, а не пересборка экрана', () => {
  const src = readFileSync(new URL('../js/circles/chat-view.js', import.meta.url), 'utf8');
  assert.ok(src.includes('liveList(feed, rowsOf'), 'лента строится построчно');
  assert.ok(!/for \(const m of list\.slice/.test(src), 'старой цикл-пересборки нет');
});

test('Данные пары на экранах — в живых блоках, а не в перерисовке экрана', () => {
  const src = (f) => readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8');
  assert.ok(src('screens/love/love.js').includes('live(() => theirsBlock('), 'любовь: его анкета');
  assert.ok(src('screens/intim/intim.js').includes('live(() => mapView('), 'интим: карта желаний');
  assert.ok(src('screens/charts/charts.js').includes('liveInto(view'), 'карты рождения: экран целиком');
  const us = src('screens/us/us.js');
  assert.ok(us.includes('live(tabBody)') && us.includes('live(() => teamCard(') && us.includes('live(() => childrenBlock('), 'мы: вкладки и семья');
  const kid = src('kids/kid-app.js');
  assert.ok(kid.includes('live(() => [screens[tab](api)]') && kid.includes('watching(key)'), 'детский кабинет: вкладка и правило записи');
});

test('Номер версии семьи не хранится ни у родителя, ни у ребёнка: растёт с каждым сообщением', () => {
  const kid = readFileSync(new URL('../js/kids/kid-store.js', import.meta.url), 'utf8');
  assert.ok(/const \{ version, \.\.\.stable \} = me\.family/.test(kid));
});
