// Повтор по графику (владелец, 15.11.2026): главные навыки — раз в месяц, важные — раз в два, остальные — раз в три.
// Дни повторов — 4-й и 5-й поровну (владелец, 23.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueRepeats, repeatsForDay, MAX_PER_DAY, REPEAT_DAYS } from '../js/program/repeats.js';

const weeks = [
  { tasks: [{ title: 'Двери', repeat: 'month' }, { title: 'Взгляд', repeat: 'two' }, { title: 'Подруга' }] },
  { tasks: [{ title: 'Голос', repeat: 'three' }] },
  { tasks: [] },
  { tasks: [{ title: 'Повтор: двери' }] },
];
const names = (list) => list.map((r) => r.task.title);

test('навык возвращается через 4, 8, 12 недель — по своему ритму; задание без ритма — один раз', () => {
  assert.deepEqual(names(dueRepeats(weeks, 5)), ['Двери'], 'неделя 5: через месяц');
  assert.deepEqual(names(dueRepeats(weeks, 9)), ['Двери', 'Взгляд'], 'неделя 9: месяц и два');
  assert.deepEqual(names(dueRepeats(weeks, 14)), ['Голос'], 'неделя 14: три месяца от недели 2');
  assert.deepEqual(names(dueRepeats(weeks, 6)), [], 'неделя 6 — ничего');
  assert.ok(!names(dueRepeats(weeks, 13)).includes('Подруга'));
});

test('дни 4 и 5 делят повторы поровну по очереди, главные — в оба дня; в другие дни — ничего', () => {
  assert.deepEqual(REPEAT_DAYS, [4, 5]);
  assert.deepEqual(names(repeatsForDay(weeks, 9, 4)), ['Двери'], 'первый — в 4-й день');
  assert.deepEqual(names(repeatsForDay(weeks, 9, 5)), ['Взгляд'], 'второй — в 5-й день');
  for (const n of [1, 2, 3, 6, 7]) assert.deepEqual(repeatsForDay(weeks, 9, n), [], `день ${n}`);
  const many = [{ tasks: ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((x) => ({ title: x, repeat: 'two' }))
    .concat([{ title: 'главное', repeat: 'month' }, { title: 'тоже главное', repeat: 'month' }]) }];
  const d4 = repeatsForDay(many, 9, 4);
  const d5 = repeatsForDay(many, 9, 5);
  assert.equal(d4.length, MAX_PER_DAY);
  assert.equal(d5.length, MAX_PER_DAY);
  assert.equal(d4[0].task.title, 'главное');
  assert.equal(d5[0].task.title, 'тоже главное');
  assert.equal(new Set([...names(d4), ...names(d5)]).size, 6, 'дни не повторяют друг друга');
});
