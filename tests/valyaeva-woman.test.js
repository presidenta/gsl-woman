// «Предназначение быть женщиной» — пересказ (js/books/valyaeva-woman/, 18.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valyaevaWomanItem } from '../js/books/valyaeva-woman/index.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);

test('Валяева «Женщина»: главы по порядку, у каждой текст; подпись «пересказ»; заготовок рода не осталось', () => {
  const w = valyaevaWomanItem('woman', 'ru');
  const m = valyaevaWomanItem('man', 'ru');
  assert.equal(w.key, 'valyaevawoman');
  assert.match(w.byline, /Пересказ книги Ольги Валяевой «Предназначение быть женщиной»/);
  assert.match(w.byline, /не сама книга/);
  assert.ok(w.groups[0].title.startsWith('Предисловие'));
  const nums = w.groups.slice(1).map((g) => Number(g.title.match(/^Глава (\d+)\./)[1]));
  assert.deepEqual(nums, nums.map((_, i) => i + 1), 'главы подряд с первой');
  for (const g of w.groups) assert.ok(g.entries.length && g.sections.length, g.title);
  for (const c of [w, m]) for (const s of strings(c)) assert.doesNotMatch(s, /\{[^}]*\|[^}]*\}/);
  assert.notEqual(w.lead, m.lead, 'у мужчины своё вступление');
  assert.match(m.lead, /лучше понять её/);
});

test('Валяева «Женщина»: её слова — дословно', () => {
  const all = JSON.stringify(valyaevaWomanItem('woman', 'ru'));
  for (const q of ['Женщина не должна ничего делать. Женщина создана, чтобы чувствовать.', '«Женщина в два раза ненасытнее, в четыре раза пугливее, в шесть раз нахальнее, в восемь раз похотливее»', 'прав тот, кто счастлив', '«если вам приходится доказывать другим, что вы — леди, значит это не так»'])
    assert.ok(all.includes(q), q);
});

test('Валяева «Женщина»: на украинском и английском пока русский текст с пометкой', () => {
  assert.match(valyaevaWomanItem('woman', 'ua').lead, /^Український переклад готується/);
  assert.match(valyaevaWomanItem('woman', 'en').lead, /^English version in development/);
});
