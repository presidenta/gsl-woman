import { test } from 'node:test';
import assert from 'node:assert/strict';
import { write } from '../js/core/store.js';

test('подсказка по теме недели: неделя про деньги — сначала «Деньги и роли в паре»', async () => {
  write('locks', {
    on: true, keys: 1, streak: 0, open: {}, sections: {},
    catalog: [
      { id: 'meet.1', section: 'meet', title: 'Как держаться', about: 'Как держаться' },
      { id: 'archive.give.3', section: 'archive', title: 'Что я могу ему дать — главы 5–6', about: 'Что я могу ему дать · Деньги и роли в паре' },
      { id: 'goal.week', section: 'goals', title: 'Цель на неделю', about: 'Цель на неделю' },
    ],
  });
  const { recommended } = await import('../js/locks/recommend.js');
  assert.equal(recommended('married', 'Деньги и благодарность')[0].id, 'archive.give.3');
  assert.equal(recommended('single', 'Тишина')[0].id, 'meet.1', '«В поиске» — первое свидание');
});
