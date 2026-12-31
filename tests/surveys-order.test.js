import { test } from 'node:test';
import assert from 'node:assert/strict';
import { surveysOrder, ORDER } from '../js/surveys-order/order.js';

/* Все анкеты открыты всем (владелец 16.12.2026: «участник видит все разделы точно так же, как администратор»). */
test('в списке все анкеты своей части, без повторов', () => {
  for (const [part, list] of Object.entries(ORDER)) {
    assert.deepEqual(surveysOrder(part, 'married'), list);
    assert.equal(new Set(list).size, list.length);
  }
});

test('«в поиске» — без «Жены или только мамы?»', () => {
  assert.ok(!surveysOrder('woman', 'single').includes('wifemom'));
  assert.equal(surveysOrder('woman', 'single').length, ORDER.woman.length - 1);
});

test('анкеты о детях — у кого детей нет, прячутся; начатая остаётся', () => {
  const order = surveysOrder('woman', 'married', { childless: true });
  assert.ok(!order.includes('wifemom') && !order.includes('lovetie') && !order.includes('queen'));
  assert.ok(surveysOrder('man', 'married', { childless: true, keep: (id) => id === 'lovetie' }).includes('lovetie'));
});
