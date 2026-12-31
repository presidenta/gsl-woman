import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS, ht } from '../js/honest-test/texts.js';
import { summary, stateOf, promises } from '../js/honest-test/honest.js';
import { ORDER, FREE } from '../js/surveys-order/order.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('«Честный тест»: название у части своё, без «прямо» и «просто»; надписи — одни ключи на ru / ua / en', () => {
  assert.equal(ht('title', 'woman'), 'Честный тест: выберет ли меня мужчина моей мечты сегодня?');
  assert.equal(ht('title', 'man'), 'Честный тест: выберет ли меня женщина моей мечты сегодня?');
  assert.equal(PACKS.ua.title.man, 'Чесний тест: чи вибере мене жінка моєї мрії сьогодні?');
  assert.equal(PACKS.ua.title.woman, 'Чесний тест: чи вибере мене чоловік моєї мрії сьогодні?');
  const vars = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
  const text = (v) => (v && typeof v === 'object' ? v.woman : v);
  for (const l of ['ua', 'en']) {
    assert.deepEqual(Object.keys(PACKS[l]).sort(), Object.keys(PACKS.ru).sort(), l);
    for (const [k, v] of Object.entries(PACKS.ru)) if (!['st', 'step'].includes(k)) assert.equal(vars(text(PACKS[l][k])), vars(text(v)), `${l}: ${k}`);
    for (const k of ['st', 'step']) assert.deepEqual(Object.keys(PACKS[l][k]), Object.keys(PACKS.ru[k]));
  }
  for (const pack of Object.values(PACKS)) assert.ok(!/молодец|умница|отлично/i.test(JSON.stringify(pack)), 'без оценок');
  assert.ok(!/[а-яёіїєґ]/i.test(JSON.stringify(PACKS.en)));
});

test('«Честный тест»: личный итог — баланс, внимание, перекос; пропущенное — не перекос', () => {
  const parts = ['a', 'b', 'c', 'd'];
  const item = { key: 'x', giveParts: parts };
  const st = (v, i = item) => stateOf(i, v);
  assert.equal(st({ want: '+', give: ['+', '+', '+', '+'] }), 'balance');
  assert.equal(st({ want: '+', give: ['+', '-', null, null] }), 'skew');
  assert.equal(st({ want: '+', give: ['+', null, null, null] }), 'attention');
  assert.equal(st({ want: '+' }), 'open');
  assert.equal(st({ want: '+', give: [null, null, null, null] }), 'open');
  assert.equal(st({ want: '-', give: ['-', '-', '-', '-'] }), 'no');
  assert.equal(st({ want: '?' }), 'think');
  assert.equal(st(undefined), 'empty');
  assert.equal(st({ want: '+', give: '-' }), 'skew', 'старый ответ — одна отметка на весь абзац');
  assert.deepEqual(promises(item, { give: '+' }).map((p) => p.mark), ['+', '+', '+', '+']);
  assert.equal(st({ want: '+', give: '?' }, { key: 'y', give: 'весь абзац' }), 'attention');
  const answers = { 'exchange.a': { want: '+', give: ['-', '-', '-', '+'] }, 'exchange.b': { want: '+', give: ['-', '+', '+', '+'] }, 'exchange.c': { want: '+' } };
  const s = summary(['a', 'b', 'c', 'd'].map((key) => ({ key, label: key, giveParts: parts })), (k) => answers[k]);
  assert.deepEqual([s.counts.skew, s.counts.open, s.counts.empty, s.answered], [2, 1, 1, 3]);
  assert.equal(s.by.skew[0].item.key, 'b', 'начинать — там, где до баланса ближе');
});

test('«Честный тест»: одна анкета вместо двух — вторая в списке, без ключа, старый адрес ведёт в неё', () => {
  const main = src('js/main.js');
  assert.match(main, /router\.define\('deal', dealScreen\)/);
  assert.match(main, /router\.define\('honest', dealScreen\)/);
  for (const part of ['woman', 'man']) {
    assert.equal(ORDER[part][1], 'deal');
    assert.ok(!ORDER[part].includes('honest'));
  }
  assert.ok(FREE.includes('deal'));
  assert.match(src('styles/app.css'), /js\/honest-test\/honest\.css/);
  assert.match(src('styles/anketa-page.css'), /js\/honest-test\/honest\.css/, 'гость по ссылке видит тот же итог');
  assert.match(src('js/screens/anketa/second.js'), /onChange: mine\.paint/, 'итог обновляется сразу');
  for (const f of ['js/anketa/texts.js', 'js/screens/goals/goals.js']) assert.ok(!/Мои запросы|Мої запити|My requests/.test(src(f)), f);
});
