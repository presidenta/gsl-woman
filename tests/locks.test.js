import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS } from '../js/locks/texts.js';
import * as data from '../js/locks/data.js';
import { gate } from '../js/locks/gate.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('ключи и замки: надписи — одни ключи на ru / ua / en', () => {
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
});

test('замки выключены — всё открыто, ключей нет, пункт строится как был', () => {
  assert.equal(data.on(), false);
  assert.equal(data.isOpen('charts.pyth'), true);
  assert.equal(data.keys(), 0);
  assert.equal(gate('charts.pyth', () => 'пункт'), 'пункт');
});

test('стыковка: шапка, запуск, вид отдельно, замки в «Красном флаге» и «Картах»', () => {
  assert.match(src('js/main.js'), /locks\.start\(\)/);
  assert.match(src('js/main.js'), /keysButton\(/);
  assert.match(src('index.html'), /js\/locks\/look\/look\.css/);
  assert.match(src('js/screens/redflag/redflag.js'), /gate\(`redflag\.\$\{i \+ 1\}`/);
  for (const id of ['charts.pyth', 'charts.matrix', 'charts.hd', 'charts.pyth-pair', 'charts.matrix-pair', 'charts.hd-pair']) {
    assert.ok(src('js/screens/charts/charts.js').includes(`gate('${id}'`), id);
  }
});

test('письма: пять сроков, у каждого замок; одно запечатанное на срок, дата — по сроку', async () => {
  const { SLOTS, composeSlot, openAtForSlot } = await import('../js/letters/letters.js');
  assert.deepEqual(SLOTS, ['6m', '1y', '3y', '5y', '10y']);
  const now = new Date(2027, 0, 31);
  assert.equal(openAtForSlot('6m', now), '2027-07-31');
  assert.equal(openAtForSlot('3y', now), '2030-01-31');
  const a = composeSlot([], { text: 'Привет', slot: '6m' }, now);
  assert.equal(a.slot, '6m');
  assert.equal(composeSlot([a], { text: 'Ещё', slot: '6m' }, now), null, 'на срок — одно запечатанное');
  assert.ok(composeSlot([a], { text: 'Ещё', slot: '1y' }, now));
  assert.match(src('js/letters/letters-view.js'), /gate\(`letter\.\$\{slot\}`/);
});

test('цели: восемь папок по срокам, у каждой замок; цель без срока — в папке «на год»', async () => {
  const { HORIZONS, horizonOf } = await import('../js/goals/horizons.js');
  assert.deepEqual(HORIZONS, ['week', 'month', '3m', '6m', '1y', '3y', '5y', '10y']);
  assert.equal(horizonOf({}), '1y');
  assert.equal(horizonOf({ horizon: 'week' }), 'week');
  assert.match(src('js/screens/goals/goals.js'), /gate\(`goal\.\$\{x\}`/);
});
