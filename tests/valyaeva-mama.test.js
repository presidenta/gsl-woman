// «Предназначение быть мамой» — пересказ (тексты — на сервере, js/library/): вся книга, ru + ua (владелец 23.12.2026: «выложи всю книжку»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bookItem, ARCHIVE_BOOKS } from '../js/library/books.js';
import { fillLibrary, SKIP } from './library-data.js';
import { BY_KEY } from '../js/photos/catalog.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);
// Часть → число глав; в части VI после «Мальчиков и девочек» (4) — раздел «Образование детей» (7)
const PARTS = [['I', 5], ['II', 15], ['III', 9], ['IV', 11], ['V', 11], ['VI', 4], ['VI · Образование детей', 7], ['VII', 12], ['VIII', 10]];

const valyaevaMamaItem = (side, lang = 'ru') => bookItem('valyaevamama', side, lang);
await fillLibrary();

test('Валяева «Мама»: вся книга по порядку — вступление, предисловие, восемь частей, послесловие, литература', SKIP, () => {
  const w = valyaevaMamaItem('woman', 'ru');
  assert.equal(w.key, 'valyaevamama');
  assert.match(w.byline, /Пересказ книги Ольги Валяевой «Предназначение быть мамой»/);
  assert.match(w.byline, /не сама книга/);
  const t = w.groups.map((g) => g.title);
  assert.ok(t[0].startsWith('Посвящение'));
  assert.ok(t[1].startsWith('Предисловие'));
  let at = 2;
  for (const [part, n] of PARTS) {
    for (let k = 1; k <= n; k++, at++) assert.ok(t[at].startsWith(`Часть ${part} · Глава ${k}.`), `${t[at]} — ждали часть ${part}, главу ${k}`);
  }
  assert.deepEqual(t.slice(at), ['Послесловие. Мамы, вы уже сейчас — замечательные!', 'Список литературы']);
  for (const g of w.groups) assert.ok(g.entries.length && g.sections.length, g.title);
  assert.equal(w.groups.at(-1).sections[0].entries.length, 41, 'список литературы — 41 книга');
  assert.equal(w.groups.length, 88);
});

test('Валяева «Мама»: украинская книга — та же, розділ у розділ; без русских букв; у мужчины своё вступление', SKIP, () => {
  for (const side of ['woman', 'man']) {
    const r = valyaevaMamaItem(side, 'ru');
    const u = valyaevaMamaItem(side, 'ua');
    assert.equal(u.groups.length, r.groups.length);
    r.groups.forEach((g, i) => {
      const h = u.groups[i];
      assert.equal(h.entries.length, g.entries.length, g.title);
      assert.deepEqual(h.sections.map((s) => s.entries.length), g.sections.map((s) => s.entries.length), g.title);
    });
    for (const c of [r, u]) for (const s of strings(c)) assert.doesNotMatch(s, /\{[^}]*\|[^}]*\}/);
  }
  const u = valyaevaMamaItem('woman', 'ua');
  assert.equal(u.title, '«Призначення бути мамою» — переказ');
  assert.match(u.groups[2].title, /^Частина I · Розділ 1\./);
  for (const s of strings(u)) assert.doesNotMatch(s, /[ыэёъЫЭЁЪ]/, s.slice(0, 80));
  assert.notEqual(valyaevaMamaItem('woman', 'ru').lead, valyaevaMamaItem('man', 'ru').lead);
  assert.match(valyaevaMamaItem('man', 'ru').lead, /Прочитай, чтобы понять/);
  assert.match(valyaevaMamaItem('man', 'ua').lead, /Прочитай, щоб зрозуміти/);
  assert.match(valyaevaMamaItem('woman', 'en').lead, /^English version in development/);
});

test('Валяева «Мама»: её слова, истории и письма — дословно; резюме частей на месте', SKIP, () => {
  const book = valyaevaMamaItem('woman', 'ru');
  const all = JSON.stringify(book);
  for (const q of [
    'Как бы сильно я ни любила его, Бог любит его сильнее',
    'Главная потребность ребенка — потребность быть вместе со счастливыми родителями',
    'Не воспитывайте детей, все равно они будут похожи на вас. Воспитывайте себя',
    'Чтобы воспитать крылатого ребенка, нужно самим научиться летать…',
    'Каша, в которой ваш малыш вымазал ручонки, слаще небесного нектара',
    'Мамочка, ты самая лучшая, ты все сделала хорошо и правильно.',
    'Дети ждать не могут',
  ]) assert.ok(all.includes(q), q);
  for (const r of ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']) {
    assert.ok(book.groups.some((g) => g.sections.some((s) => s.title === `Резюме части ${r}` || s.title.startsWith(`Резюме части ${r} — `))), `резюме части ${r}`);
  }
});

test('Валяева «Мама»: по правилам владельца — ни слова о прививках, расстановок в заданиях нет, рекламы нет', SKIP, () => {
  for (const lang of ['ru', 'ua']) {
    const book = valyaevaMamaItem('woman', lang);
    for (const s of strings(book)) assert.doesNotMatch(s, /прививк|вакцин|щеплен(ня|ь|ням|нях)\b/i, s.slice(0, 80));
    const tasks = book.groups.flatMap((g) => g.sections.filter((s) => /^Практика/.test(s.title)));
    assert.ok(tasks.length > 60);
    for (const s of strings(tasks)) assert.doesNotMatch(s, /расстанов|розстанов|Хеллинг|Геллінг/i, s.slice(0, 80));
    assert.doesNotMatch(JSON.stringify(book), /0108\.ru|Марафон женственности|флешмоб/i);
  }
});

test('Валяева «Мама»: своё фото по ключу и место в «Тайном архиве» — после «Жены и музы»', SKIP, () => {
  assert.equal(BY_KEY['archive.valyaevamama.woman'], 139);
  assert.equal(BY_KEY['archive.valyaevamama.man'], 120);
  const archive = readFileSync(new URL('../js/screens/archive/archive.js', import.meta.url), 'utf8');
  assert.match(archive, /ARCHIVE_BOOKS\.map/);
  assert.deepEqual(ARCHIVE_BOOKS, ['chapman', 'valyaevawoman', 'valyaevawife', 'valyaevamama', 'valyaevacrisis']);
});
