// Люди «Разбора по дате рождения» (js/charts/people.js): правка записи (✎, сборка 389, владелец 25.12.2026 —
// «можно редактировать этот раздел»). Меняются имя, дата, время, город и раздел (перенос); id и пометка ссылки — прежние.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../js/core/store.js';
import * as people from '../js/charts/people.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}

test('правка: «Без імені» получает имя, раздел и id не меняются, другие люди не задеты', () => {
  store._useBackend(fakeStorage());
  const yana = people.add({ name: 'Яна', role: 'friend', date: '1986-07-28', noName: 'Без імені' });
  // номер записи — от времени: человек руками двоих в одну миллисекунду не добавит, тест — может
  for (const t = Date.now(); Date.now() === t;);
  const anon = people.add({ name: '', role: 'friend', date: '1986-07-01', noName: 'Без імені', shareId: 'abc' });
  assert.equal(anon.name, 'Без імені');
  const city = { text: 'Вінниця', lat: 49.23, lon: 28.47, tz: 'Europe/Kyiv' };
  const got = people.update(anon.id, { name: '  Олена ', date: '1986-07-02', time: '07:30', city, noName: 'Без імені' });
  assert.deepEqual(got, { id: anon.id, name: 'Олена', role: 'friend', date: '1986-07-02', time: '07:30', city, shareId: 'abc' });
  assert.deepEqual(people.list(), [yana, got]);
  // стёрли имя — снова «без имени» на языке экрана
  assert.equal(people.update(anon.id, { name: ' ', date: '1986-07-02', noName: 'No name' }).name, 'No name');
  // чужого id нет — ничего не меняется
  assert.equal(people.update('нет-такого', { name: 'X', date: '2000-01-01' }), null);
  assert.equal(people.list().length, 2);
});

test('перенос в другой раздел: из «Пары» в «Друзья» — в паре остаётся один; неизвестный раздел не меняет прежний', () => {
  store._useBackend(fakeStorage());
  const a = people.add({ name: 'Андрій', role: 'partner', date: '1985-01-01' });
  for (const t = Date.now(); Date.now() === t;);
  const b = people.add({ name: 'Ігор', role: 'partner', date: '1987-02-02' });
  const moved = people.update(b.id, { name: 'Ігор', date: '1987-02-02', role: 'friend' });
  assert.equal(moved.role, 'friend');
  assert.equal(moved.id, b.id);
  assert.deepEqual(people.list().filter((p) => p.role === 'partner').map((p) => p.id), [a.id]);
  assert.equal(people.update(b.id, { name: 'Ігор', date: '1987-02-02', role: 'nonsense' }).role, 'friend');
  assert.equal(people.update(b.id, { name: 'Ігор', date: '1987-02-02' }).role, 'friend');
});
