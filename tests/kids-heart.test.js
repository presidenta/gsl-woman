// «Пять путей к сердцу ребёнка» (js/books/kids-heart/), практики в кабинете родителя (js/kids-practice/) и детские
// разделы «Скорой помощи» (js/sos/), 29.11.2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kidsHeartItem, KIDS_HEART_HREF } from '../js/books/kids-heart/index.js';
import { content } from '../js/sos/content-ru.js';
import { practiceText } from '../js/kids-practice/texts.js';
import { weekOf, pastWeeks, countsOf, leadersOf, hoursLast4, LANGS } from '../js/kids-practice/practice.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);
const all = (x) => JSON.stringify(x);

test('Книга: все главы по порядку, у каждой есть текст; без заготовок рода', () => {
  const w = kidsHeartItem('woman');
  assert.equal(w.key, 'kidsheart');
  const titles = w.groups.map((g) => g.title);
  for (let n = 1; n <= 12; n++) assert.ok(titles.some((t) => t.startsWith(`Глава ${n}.`)), `глава ${n}`);
  assert.ok(titles.some((t) => t.startsWith('Наказание: кто, как и что нельзя')));
  assert.ok(titles.some((t) => t.startsWith('Заключение')));
  assert.ok(titles.some((t) => t.startsWith('Руководство к действию')));
  for (const g of w.groups) assert.ok((g.entries?.length || 0) + (g.sections?.length || 0) > 0, `пусто: ${g.title}`);
  for (const side of ['woman', 'man']) for (const str of strings(kidsHeartItem(side))) assert.doesNotMatch(str, /[{}|]/, `заготовка: ${str.slice(0, 80)}`);
});

test('Книга: «Лестница гнева» — 15 ступеней дословно, сверху вежливость, внизу пассивная агрессия', () => {
  const anger = kidsHeartItem('woman').groups.find((g) => g.title.startsWith('Глава 10'));
  const ladder = anger.sections.find((s) => s.title.startsWith('Лестница гнева')).entries;
  assert.equal(ladder.length, 15);
  assert.equal(ladder[0].text, 'Вежливость. Стремление найти решение. Гнев направлен на его источник. Выражается только основная жалоба. Логика.');
  assert.equal(ladder[14].text, 'Пассивная агрессия.');
});

test('Книга: список требований Кэмпбелла к себе — пять пунктов дословно', () => {
  const end = kidsHeartItem('woman').groups.find((g) => g.title.startsWith('Заключение'));
  const list = end.sections.find((s) => s.title.startsWith('Требования к себе')).entries.map((e) => e.text);
  assert.equal(list.length, 5);
  assert.equal(list[2], 'Воспитывать ребёнка с любовью. Всегда спрашивать себя: «Что ему нужно?» — и потом пытаться найти разумный ответ.');
  assert.equal(list[4], 'Научить ребёнка владеть своими чувствами и гневом — этой цели нужно достичь к шестнадцати-семнадцати годам.');
});

test('Книга: наказание — без ударов и унижения', () => {
  const punish = all(kidsHeartItem('woman').groups.find((g) => g.title.startsWith('Наказание')));
  assert.match(punish, /бить/i);
  assert.match(punish, /униж/i);
});

test('Скорая помощь: «Ребёнок злится» и «Я сорвалась (сорвался) на ребёнка» ведут в книгу', () => {
  const w = content('woman');
  const m = content('man');
  const angry = w.groups.find((g) => g.title === 'Ребёнок злится, кричит, срывается');
  const broke = w.groups.find((g) => g.title === 'Я сорвалась на ребёнка — как исправить');
  assert.ok(angry && broke);
  for (const g of [angry, broke]) assert.equal(g.link.href, KIDS_HEART_HREF);
  assert.ok(m.groups.some((g) => g.title === 'Я сорвался на ребёнка — как исправить'));
  assert.doesNotMatch(all(m), /Я накричала|кричала я, потому что устала/);
});

test('Практики: недели, счёт выбора, лидер, «наш час» за 4 недели; надписи на трёх языках', () => {
  const wed = new Date(2026, 10, 25); // среда 25.11.2026
  assert.equal(weekOf(wed), '2026-11-23');
  assert.equal(weekOf(new Date(2026, 10, 29)), '2026-11-23'); // воскресенье — та же неделя
  assert.deepEqual(pastWeeks(2, wed), ['2026-11-16', '2026-11-09']);
  const ch = [{ lang: 'time' }, { lang: 'gifts' }, { lang: 'time' }];
  assert.equal(countsOf(ch).time, 2);
  assert.deepEqual(leadersOf(ch), ['time']);
  assert.deepEqual(leadersOf([]), []);
  assert.equal(hoursLast4({ '2026-11-23': true, '2026-11-09': true, '2026-10-26': true }, wed), 2);
  for (const lang of ['ru', 'ua', 'en']) {
    const T = practiceText(lang);
    for (const l of LANGS) assert.ok(T.langs[l]);
    assert.equal(T.angerSteps.length, 5);
    assert.ok(T.bookTitle && T.vesselTitle && T.hourTitle && T.choiceTitle && T.angerTitle);
  }
});
