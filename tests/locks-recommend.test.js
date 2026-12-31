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

/* Владелец 29.12.2026: договор и стоп-слово остаются под замком, но их советуют открыть первыми — всем и всегда. */
test('договор и стоп-слово: первым в подсказке и в своём разделе, пока закрыто', async () => {
  const lock = (id, section, title) => ({ id, section, title, about: title });
  const state = { on: true, keys: 2, streak: 0, open: {}, sections: { intim: 'Интим 18⁺' }, catalog: [
    lock('meet.1', 'meet', 'Как держаться'), lock('goal.week', 'goals', 'Деньги и благодарность'),
    lock('intim.why', 'intim', 'Почему близость — опора пары'), lock('intim.safety', 'intim', 'Красный флаг: договор и стоп-слово')] };
  const data = await import('../js/locks/data.js');
  Object.assign(data.get(), state); // модуль читает запись один раз, при загрузке
  const { recommended, firstOnTop } = await import('../js/locks/recommend.js');
  for (const p of ['married', 'single', 'dating']) assert.equal(recommended(p, 'Деньги и благодарность')[0].id, 'intim.safety', p);
  assert.deepEqual(firstOnTop(state.catalog.slice(2)).map((l) => l.id), ['intim.safety', 'intim.why']);
  const { PACKS } = await import('../js/locks/texts.js');
  for (const [lang, pack] of Object.entries(PACKS)) assert.ok(pack.openFirst, lang);
});
