// Карточка-раскрывашка (js/ui/fold.js, 314): открытый вид ставится СРАЗУ при создании. Раньше — в микрозадаче после
// отрисовки: при каждой перерисовке открытые карточки схлопывались и заново раскрывались полсекунды, прокрутка
// прыгала (владелец 06.12.2026: «экран опять дёргается»; стенд: высота 3829 → 2027 → 3829, прокрутка 1778 → 1127 → 1778).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../js/ui/fold.js', import.meta.url), 'utf8');

test('fold: вид раскрытия ставится синхронно, в микрозадаче — только onToggle', () => {
  assert.doesNotMatch(src, /queueMicrotask\(apply\)/);
  assert.match(src, /function paint\(\)/);
  // paint() вызван при создании — до возврата карточки; onToggle по-прежнему позже (вызывающему нужен thumb)
  assert.match(src, /\n {2}paint\(\);\n[^\n]*\n {2}queueMicrotask\(\(\) => onToggle\?\.\(open\)\);/);
  // по клику — и вид, и onToggle
  assert.match(src, /function apply\(\) \{\s*paint\(\);\s*onToggle\?\.\(open\);/);
});
