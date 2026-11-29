// Конец раздела (js/fold-end/, 254): черта и «Свернуть» внизу каждого раскрытого раздела — везде, на трёх языках.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('конец раздела: у папок и плашек, слово «Свернуть» на трёх языках, кнопка сворачивает', () => {
  const src = read('js/fold-end/fold-end.js');
  assert.match(src, /const FOLDS = 'details\.help__folder, details\.plate--panel'/);
  assert.match(src, /ru: 'Свернуть', ua: 'Згорнути', en: 'Collapse'/);
  assert.match(src, /d\.open = false/);
  assert.match(src, /addEventListener\('toggle'/, 'раздел, открытый позже, тоже получает конец');
});

test('стыковка: main.js после каждой отрисовки, стили в index.html', () => {
  assert.match(read('js/main.js'), /foldEnd\.decorate\(shell\.view\)/);
  assert.match(read('index.html'), /js\/fold-end\/fold-end\.css/);
  assert.match(read('js/fold-end/fold-end.css'), /\.help__folder\[open\][\s\S]*border-color/);
});
