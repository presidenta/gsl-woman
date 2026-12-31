// «Предназначение быть женщиной» — пересказ (тексты — на сервере, js/library/, 18.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookItem } from '../js/library/books.js';
import { fillLibrary, SKIP } from './library-data.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);

const valyaevaWomanItem = (side, lang = 'ru') => bookItem('valyaevawoman', side, lang);
await fillLibrary();

test('Валяева «Женщина»: главы по порядку, у каждой текст; подпись «пересказ»; заготовок рода не осталось', SKIP, () => {
  const w = valyaevaWomanItem('woman', 'ru');
  const m = valyaevaWomanItem('man', 'ru');
  assert.equal(w.key, 'valyaevawoman');
  assert.match(w.byline, /Пересказ книги Ольги Валяевой «Предназначение быть женщиной»/);
  assert.match(w.byline, /не сама книга/);
  assert.ok(w.groups[0].title.startsWith('Предисловие'));
  const nums = w.groups.filter((g) => g.title.startsWith('Глава')).map((g) => Number(g.title.match(/^Глава (\d+)\./)[1]));
  assert.deepEqual(nums, Array.from({ length: 35 }, (_, i) => i + 1), 'все 35 глав подряд');
  assert.match(w.groups.at(-2).title, /^Заключение/);
  assert.match(w.groups.at(-1).title, /85 способов/);
  for (const g of w.groups) assert.ok(g.entries.length && g.sections.length, g.title);
  for (const c of [w, m]) for (const s of strings(c)) assert.doesNotMatch(s, /\{[^}]*\|[^}]*\}/);
  assert.notEqual(w.lead, m.lead, 'у мужчины своё вступление');
  assert.match(m.lead, /лучше понять её/);
});

test('Валяева «Женщина»: её слова — дословно', SKIP, () => {
  const all = JSON.stringify(valyaevaWomanItem('woman', 'ru'));
  for (const q of ['Женщина не должна ничего делать. Женщина создана, чтобы чувствовать.', '«Женщина в два раза ненасытнее, в четыре раза пугливее, в шесть раз нахальнее, в восемь раз похотливее»', 'прав тот, кто счастлив', '«если вам приходится доказывать другим, что вы — леди, значит это не так»'])
    assert.ok(all.includes(q), q);
});

test('Валяева «Женщина»: украинский — те же главы и пункты, что русский; английский — русский с пометкой', SKIP, () => {
  const shape = (b) => b.groups.map((g) => [g.entries.length, g.sections.map((s) => s.entries.length)]);
  for (const side of ['woman', 'man']) {
    const ru = valyaevaWomanItem(side, 'ru');
    const ua = valyaevaWomanItem(side, 'ua');
    assert.deepEqual(shape(ua), shape(ru));
    for (const s of strings(ua)) assert.doesNotMatch(s, /[ыэъё]|\{[^}]*\|/, `русские буквы или заготовка: ${s.slice(0, 60)}`);
  }
  const ua = valyaevaWomanItem('woman', 'ua');
  assert.match(ua.title, /Призначення бути жінкою/);
  assert.match(ua.groups.find((g) => g.title.startsWith('Розділ 33')).title, /Спідниці й сукні/);
  assert.match(valyaevaWomanItem('man', 'ua').lead, /краще зрозуміти її/);
  assert.match(valyaevaWomanItem('woman', 'en').lead, /^English version in development/);
});

test('Валяева «Женщина»: глава о юбках — 30 итогов дословно; 85 способов все на месте', SKIP, () => {
  const w = valyaevaWomanItem('woman', 'ru');
  const skirts = w.groups.find((g) => g.title.startsWith('Глава 33'));
  assert.match(skirts.title, /Юбки и платья/);
  const year = skirts.sections.find((s) => s.title.startsWith('Тридцать итогов'));
  assert.equal(year.entries.length, 30);
  assert.match(year.entries[0].text, /^В юбке гораздо проще отказаться от мужских дел/);
  assert.match(year.entries[29].text, /^И я, наконец-то, могу сказать: Я Действительно Счастлива/);
  const ways = w.groups.at(-1).sections.filter((s) => /\(\d+–\d+\)$/.test(s.title)).flatMap((s) => s.entries);
  assert.equal(ways.length, 85);
  assert.equal(ways[62].text, '63. Носите юбки и платья');
});
