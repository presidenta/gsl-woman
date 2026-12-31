// Задание с добавками, второе задание дня, повтор со стрелочкой (js/task-more/, владелец 23.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shown, PAIR } from '../js/task-more/blocks.js';
import { TM, TM_MAN } from '../js/task-more/texts.js';
import { dueRepeats } from '../js/program/repeats.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('кому видно: без only — всем; «pair» — жена и «живём вместе»; список профилей — только им', () => {
  for (const p of ['married', 'together', 'dating', 'single']) assert.equal(shown('строка', p), true);
  assert.deepEqual(PAIR, ['married', 'together']);
  const pair = { text: 'Играй свою роль, даже если смешно.', only: 'pair' };
  assert.equal(shown(pair, 'married'), true);
  assert.equal(shown(pair, 'together'), true);
  assert.equal(shown(pair, 'single'), false, 'одному «играй роль» не к чему');
  const solo = { title: 'Если ты одна или встречаешься', only: ['dating', 'single'] };
  assert.equal(shown(solo, 'dating'), true);
  assert.equal(shown(solo, 'married'), false);
});

test('надписи на трёх языках, ключи совпадают; у мужчины — свои «Комплименты ей» и «Зачем она это делает»', () => {
  const keys = Object.keys(TM.ru).sort();
  for (const lang of ['ua', 'en']) assert.deepEqual(Object.keys(TM[lang]).sort(), keys, lang);
  for (const lang of ['ru', 'ua', 'en']) assert.deepEqual(Object.keys(TM_MAN[lang]).sort(), ['complMore', 'compl', 'why', 'giftLead'].sort(), lang);
  assert.equal(TM.ru.often, 'По возможности повторяй как можно чаще.');
  assert.equal(TM_MAN.ru.why, 'Зачем она это делает');
  assert.equal(TM.ru.open, 'Открыть задание полностью');
});

test('подарок дня (gift, задания Ракова, 25.12.2026): значок, своя рамка и строка «Ты дошла / дошёл до этого дня…»', () => {
  const blocks = read('js/task-more/blocks.js');
  assert.match(blocks, /m\.gift \? 'tm-more tm-gift' : 'tm-more'/);
  assert.match(blocks, /m\.gift \? h\('p', \{ class: 'tm-gift__lead' \}, tm\('giftLead'\)\)/);
  assert.match(read('js/task-more/task-more.css'), /\.tm-gift \{/);
  assert.match(TM.ru.giftLead, /^Ты дошла до этого дня/);
  assert.match(TM_MAN.ru.giftLead, /^Ты дошёл до этого дня/);
  assert.match(TM.ua.giftLead, /^Ти дійшла/);
  assert.ok(!/домашн/i.test(Object.values(TM).map((x) => x.giftLead).join(' ')), 'не «домашнее задание»');
});

test('второе задание дня повторяется по своему ритму, как задания недели', () => {
  const weeks = [{ tasks: [{ title: 'Магия рук', repeat: 'month' }], second: { day: 3, title: 'Зайка и охотник', repeat: 'two' } }];
  assert.deepEqual(dueRepeats(weeks, 5).map((r) => r.task.title), ['Магия рук']);
  assert.deepEqual(dueRepeats(weeks, 9).map((r) => r.task.title), ['Магия рук', 'Зайка и охотник']);
});

test('стыковка: «Сегодня» берёт блоки и карточки модуля, «Слушать» у задания, второе задание — в свой день', () => {
  const today = read('js/screens/today/today.js');
  assert.match(today, /from '\.\.\/\.\.\/task-more\/blocks\.js'/);
  assert.match(today, /secondCard\(ctx, plan\)/);
  assert.match(today, /'data-listen': ''/);
  assert.doesNotMatch(today, /repeat\.tier/, 'ритм повтора людям не показываем');
  assert.match(read('js/program/index.js'), /second: kind === 'task' && plan\.second\?\.day === n/);
  assert.match(read('js/score/score.js'), /second: deeds\.isDone\(iso, 'second'\)/);
  assert.match(read('styles/app.css'), /js\/task-more\/task-more\.css/);
});

test('повтор: стрелочка в кружке с подсказкой, задание раскрывается на месте, «Свернуть» — общая кнопка', () => {
  const cards = read('js/task-more/cards.js');
  assert.match(cards, /class: 'tm-arrow'/);
  assert.match(cards, /'data-tip': tm\('open'\)/);
  assert.match(cards, /endButton\(r\.task\.title/);
  assert.match(read('js/task-more/task-more.css'), /\.tm-arrow:hover::after/);
});

test('«Как делать»: шаг-объект { b, text } рисуется словами, а не «[object Object]»; only скрывает чужое (проверка 24.12.2026)', async () => {
  // крошечная подделка DOM — только то, что нужно h()
  class FakeNode { constructor(text = '') { this.text = text; this.kids = []; } get textContent() { return this.text + this.kids.map((k) => k.textContent).join(''); } }
  class FakeEl extends FakeNode { constructor(tag) { super(); this.tag = tag; } append(...k) { this.kids.push(...k); } setAttribute() {} addEventListener() {} }
  const saved = { document: globalThis.document, Node: globalThis.Node };
  globalThis.Node = FakeNode;
  globalThis.document = { createElement: (t) => new FakeEl(t), createTextNode: (s) => new FakeNode(s) };
  try {
    const { howList } = await import('../js/task-more/blocks.js');
    const ol = howList([{ b: 'Решимость.', text: 'Реши одно дело.' }, 'Просто шаг.', { text: 'Только паре.', only: 'pair' }], 'single');
    assert.equal(ol.tag, 'ol');
    assert.equal(ol.kids.length, 2, 'шаг «только паре» одному не виден');
    assert.equal(ol.kids[0].textContent, 'Решимость. Реши одно дело.');
    assert.ok(!ol.textContent.includes('[object'), ol.textContent);
  } finally {
    globalThis.document = saved.document; globalThis.Node = saved.Node;
  }
  const today = read('js/screens/today/today.js');
  assert.match(today, /howList\(task\.how, plan\.profile\)/, 'задание дня рисует шаги тем же howList');
});

test('415: день 1 — на виду выбранные шаги и одна фраза, всё задание — под «Хочу подробнее»', async () => {
  class FakeNode { constructor(text = '') { this.text = text; this.kids = []; } get textContent() { return this.text + this.kids.map((k) => k.textContent).join(''); } }
  class FakeEl extends FakeNode { constructor(tag) { super(); this.tag = tag; } append(...k) { this.kids.push(...k); } setAttribute() {} addEventListener() {} }
  const saved = { document: globalThis.document, Node: globalThis.Node };
  globalThis.Node = FakeNode;
  globalThis.document = { createElement: (t) => new FakeEl(t), createTextNode: (s) => new FakeNode(s) };
  try {
    const { briefBlock } = await import('../js/task-more/blocks.js');
    const task = { how: ['раз', 'два', 'три'], say: [{ label: 'Ему', text: 'Фраза.' }, { label: 'Ещё', text: 'Другая.' }], brief: { how: [0, 2], say: 0 } };
    assert.equal(briefBlock(task, 'married').textContent, 'разтриЕмуФраза.');
    assert.equal(briefBlock({ ...task, brief: undefined }, 'married'), null, 'нет поля — задание целиком, как раньше');
  } finally {
    globalThis.document = saved.document; globalThis.Node = saved.Node;
  }
  const { TM } = await import('../js/task-more/texts.js');
  for (const l of ['ru', 'ua', 'en']) assert.ok(TM[l].detail, l);
  assert.match(read('js/screens/today/today.js'), /brief \? \[brief, detailFold\(full\)\] : \[full\]/);
});
