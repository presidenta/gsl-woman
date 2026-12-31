// Замок анкеты стоит и в списке, и на самом её экране: прямой адрес и закладка без ключа не открывают (27.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearAll, write } from '../js/core/store.js';

test('закрытая анкета по прямому адресу возвращает к списку; начатая и бесплатная — открыты', async () => {
  clearAll();
  write('account', { token: 't', userId: 'u1', gender: 'female', role: 'member' });
  const { turnedAway, allowed } = await import('../js/surveys-order/open.js');
  const locks = await import('../js/locks/data.js');
  globalThis.location = { hash: '#/check?id=wishes' };
  // Замки ещё не пришли — не решаем
  assert.equal(locks.known(), false);
  assert.equal(turnedAway('wishes'), false);
  const was = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ on: false, keys: 0, streak: 0, open: { 'surveys.queen': null }, sections: {}, catalog: [{ id: 'surveys.wishes' }] }), { status: 200, headers: { 'content-type': 'application/json' } });
  await locks.refresh();
  assert.equal(locks.known(), true);
  globalThis.fetch = was;
  assert.equal(turnedAway('wishes'), true);
  assert.equal(globalThis.location.hash, '#/goals?open=surveys');
  assert.equal(allowed('queen'), true); // открыта ключом
  assert.equal(allowed('love'), true); // без замка
  assert.equal(allowed('trust'), true); // живёт в «Детях», не в анкетах
  write('checks', { wishes: { items: [] } });
  assert.equal(turnedAway('wishes'), false); // начата — остаётся открытой
  clearAll();
  delete globalThis.location;
});

test('список замков приходит один раз: дальше — только состояние, список остаётся на телефоне', async () => {
  clearAll();
  write('account', { token: 't', userId: 'u2', gender: 'female', role: 'member' });
  const locks = await import('../js/locks/data.js');
  const was = globalThis.fetch;
  const asked = [];
  const answers = [
    { on: true, keys: 0, streak: 0, open: {}, sub: null, list: 'L1', sections: { goals: 'Мои цели' }, catalog: [{ id: 'goal.week', title: 'Цель на неделю' }] },
    { on: true, keys: 2, streak: 1, open: { 'goal.week': null }, sub: null, list: 'L1' },
  ];
  globalThis.fetch = async (url) => { asked.push(String(url)); return new Response(JSON.stringify(answers[asked.length - 1]), { status: 200, headers: { 'content-type': 'application/json' } }); };
  await locks.refresh();
  await locks.refresh();
  globalThis.fetch = was;
  assert.match(asked[0], /\/api\/gsl\/locks$/);
  assert.match(asked[1], /\/api\/gsl\/locks\?have=L1$/);
  assert.equal(locks.keys(), 2);
  assert.equal(locks.isOpen('goal.week'), true);
  assert.equal(locks.titleOf('goal.week'), 'Цель на неделю');
  clearAll();
});
