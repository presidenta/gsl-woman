// Конец раздела (js/fold-end/, 254): черта и «Свернуть» внизу каждого раскрытого раздела — везде, на трёх языках.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('конец раздела: у любой раскрывашки (374), слово «Свернуть» на трёх языках, кнопка сворачивает', () => {
  const src = read('js/fold-end/fold-end.js');
  assert.match(src, /const FOLDS = 'details';/);
  assert.match(src, /export function endButton\(title, onClose\)/, 'одна кнопка на всё приложение');
  assert.match(src, /ru: 'Свернуть', ua: 'Згорнути', en: 'Collapse'/);
  assert.match(src, /d\.open = false/);
  assert.match(src, /addEventListener\('toggle'/, 'раздел, открытый позже, тоже получает конец');
});

test('стыковка: main.js после каждой отрисовки, стили в index.html', () => {
  assert.match(read('js/main.js'), /foldEnd\.decorate\(shell\.view\)/);
  assert.match(read('styles/app.css'), /js\/fold-end\/fold-end\.css/);
  assert.match(read('js/fold-end/fold-end.css'), /\.help__folder\[open\][\s\S]*border-color/);
});

test('«Свернуть» внизу каждой карточки «Сегодня» — та же кнопка (владелец 23.12.2026: «абсолютно в каждом окошке»)', () => {
  const fold = read('js/ui/fold.js');
  assert.match(fold, /import \{ endButton, backTo \} from '\.\.\/fold-end\/fold-end\.js'/);
  assert.match(fold, /inner\.append\(endButton\(title/);
});