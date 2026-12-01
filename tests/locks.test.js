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
