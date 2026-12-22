import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS, ht } from '../js/honest-test/texts.js';
import { summary, statusOf } from '../js/honest-test/honest.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('«Честный тест»: название у части своё, надписи — одни ключи на ru / ua / en', () => {
  assert.equal(ht('title', 'woman'), 'Честный тест: выберет ли тебя твой мужчина мечты прямо сегодня?');
  assert.equal(ht('title', 'man'), 'Честный тест: выберет ли тебя твоя женщина мечты прямо сегодня?');
  assert.match(ht('sumSkew', 'woman'), /готова/);
  assert.match(ht('sumSkew', 'man'), /готов /);
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
  for (const pack of Object.values(PACKS)) assert.ok(!/молодец|умница|отлично/i.test(JSON.stringify(pack)), 'без оценок');
});

test('«Честный тест»: итог — баланс, зона внимания, перекос только при «Хочу +»', () => {
  const deals = ['lead', 'money', 'faith', 'shield', 'warm', 'body_need', 'body_long'].map((key, i) => ({ key, label: key, num: String(i + 1) }));
  const answers = {
    'exchange.lead': { want: '+', give: '+' },
    'exchange.money': { want: '+', give: '-' },
    'exchange.faith': { want: '+', give: '?' },
    'exchange.shield': { want: '?', give: '-' },
    'exchange.body_need': { want: '+' },
  };
  const s = summary(deals, (k) => answers[k]);
  assert.deepEqual(s.counts, { balance: 1, attention: 1, skew: 1 });
  assert.equal(s.want, 4);
  assert.deepEqual(s.skew.map((i) => i.key), ['money']);
  assert.equal(statusOf({ want: '-', give: '-' }), null);
  // «Дам взамен» по обещаниям (22.12.2026)
  assert.equal(statusOf({ want: '+', give: ['+', '+', '+'] }), 'balance');
  assert.equal(statusOf({ want: '+', give: ['+', '-', '+'] }), 'skew');
  assert.equal(statusOf({ want: '+', give: ['+', null, '?'] }), 'attention');
  assert.equal(statusOf({ want: '+', give: [null, null] }), null);
});

test('«Честный тест»: стыковка — маршрут, стиль, строка в «Анкетах» (место — очередь анкет)', () => {
  assert.match(src('js/main.js'), /router\.define\('honest', honestScreen\)/);
  assert.match(src('index.html'), /js\/honest-test\/honest\.css/);
  assert.match(src('js/screens/goals/goals.js'), /const honest = \[link\('#\/honest'/); // место в «Анкетах» — очередь (js/surveys-order/)
  assert.match(src('js/screens/goals/goals.js'), /#\/honest/);
});
