// Раздел дня говорит, что в нём выключено (js/sections/, сборка 401, владелец 27.12.2026)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../js/core/store.js';
import { switchedOff, setPicked, picked } from '../js/sections/sections.js';

const m = new Map();
store._useBackend({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } });

test('Выключено — только то, что человек выключил сам; включил — строки нет', () => {
  assert.deepEqual(switchedOff('health'), [], 'стакан на ночь по умолчанию не включён, но и не «выключен»');
  setPicked('health', 'steps', false);
  assert.deepEqual(switchedOff('health'), ['steps']);
  assert.deepEqual(switchedOff('rel'), []);
  setPicked('health', 'steps', true);
  assert.deepEqual(switchedOff('health'), []);
  assert.equal(picked('health', 'steps'), true);
});
