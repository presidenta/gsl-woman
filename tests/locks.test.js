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

test('этап 4: замки в «Первом свидании», «Вопросах», «Комплиментах», «Детях», «Секретных», «Интиме»', async () => {
  const { groupLock } = await import('../js/locks/ids.js');
  assert.equal(groupLock('compliments', 0), 'compliments.1');
  assert.equal(groupLock('kids', 6), 'kids.7');
  assert.equal(groupLock('words', 0), null);
  assert.match(src('js/screens/meet/meet.js'), /gate\(`meet\.\$\{i \+ 1\}`/);
  assert.match(src('js/screens/help/help.js'), /gate\(`questions\.\$\{i \+ 1\}`/);
  assert.match(src('js/kids-guide/kids-guide.js'), /gate\('kids\.book'/);
  assert.match(src('js/secret/secret.js'), /gate\(`secret\.\$\{i \+ 1\}`/);
  for (const id of ['intim.why', 'intim.safety', 'intim.map', 'intim.weekend']) assert.ok(src('js/screens/intim/intim.js').includes(`gate('${id}'`), id);
  assert.match(src('js/screens/intim/intim.js'), /folders\(x\.massage, 'massage', true\)/);
});

test('этап 5: «Тайный архив» — книга по 2 главы, короткий пункт целиком', async () => {
  const { groupLock, itemLock } = await import('../js/locks/ids.js');
  assert.equal(groupLock('book-k6', 0, 7, true), 'archive.book-k6.1');
  assert.equal(groupLock('book-k6', 3, 7, true), 'archive.book-k6.2');
  assert.equal(groupLock('chapman', 18, 19, true), 'archive.chapman.10');
  assert.equal(groupLock('book-k6', 0, 7, false), null, 'вне архива книги не делятся');
  assert.equal(itemLock('rules', 1), 'archive.rules');
  assert.equal(itemLock('book-k6', 7), null);
  assert.match(src('js/screens/archive/archive.js'), /archive: true/);
});
