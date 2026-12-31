import test from 'node:test';
import assert from 'node:assert/strict';
import { inScene } from '../js/screens/help/help.js';

// 330 (владелец 09.12.2026): «…думать о тебе» — и в «Вопросах: первое свидание», и в «Вопросах для пары»
test('папка с двумя разделами видна в обоих; на общем экране — один раз; старая папка — как была', () => {
  const both = { scene: 'pair', scenes: ['pair', 'date'] };
  assert.equal(inScene(both, 'date', true), true);
  assert.equal(inScene(both, 'pair', true), true);
  assert.equal(inScene(both, 'date', false), false, 'общий экран: только первый раздел');
  assert.equal(inScene(both, 'pair', false), true);
  const pair = { scene: 'pair' };
  assert.equal(inScene(pair, 'date', true), false);
  assert.equal(inScene(pair, 'pair', true), true);
  assert.equal(inScene({}, 'date', true), true, 'без раздела — везде');
  assert.equal(inScene(both, null, true), true, 'адрес без раздела');
});
