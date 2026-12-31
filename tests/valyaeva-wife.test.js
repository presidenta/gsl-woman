// «Искусство быть женой и музой» — пересказ (тексты — на сервере, js/library/): вся книга, ru + ua (владелец 22.12.2026: «выложи всю книжку»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookItem, ARCHIVE_BOOKS } from '../js/library/books.js';
import { fillLibrary, SKIP } from './library-data.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const CHAPTERS = [10, 7, 5, 16, 26, 12];

const valyaevaWifeItem = (side, lang = 'ru') => bookItem('valyaevawife', side, lang);
await fillLibrary();

test('Валяева «Жена и муза»: вся книга по порядку — эпиграф, предисловие, шесть частей с заключениями, эпилог, благодарность, подарки', SKIP, () => {
  const w = valyaevaWifeItem('woman', 'ru');
  assert.equal(w.key, 'valyaevawife');
  assert.match(w.byline, /Пересказ книги Ольги Валяевой «Искусство быть женой и музой»/);
  assert.match(w.byline, /не сама книга/);
  const t = w.groups.map((g) => g.title);
  assert.ok(t[0].startsWith('Эпиграф'));
  assert.ok(t[1].startsWith('Предисловие'));
  let at = 2;
  ROMAN.forEach((r, k) => {
    for (let n = 1; n <= CHAPTERS[k]; n++, at++) assert.ok(t[at].startsWith(`Часть ${r} · Глава ${n}.`), `${t[at]} — ждали часть ${r}, главу ${n}`);
    assert.ok(t[at].startsWith(`Часть ${r} · Заключение`), `${t[at]} — ждали заключение части ${r}`);
    at++;
  });
  assert.deepEqual(t.slice(at).map((x) => x.split('.')[0]), ['Эпилог', 'P', 'Подарок 1', 'Подарок 2', 'Подарок 3', 'Список литературы и об авторе']);
  for (const g of w.groups) assert.ok(g.entries.length && g.sections.length, g.title);
});

test('Валяева «Жена и муза»: украинская книга — та же, розділ у розділ; без русских букв; у мужчины своё вступление', SKIP, () => {
  for (const side of ['woman', 'man']) {
    const r = valyaevaWifeItem(side, 'ru');
    const u = valyaevaWifeItem(side, 'ua');
    assert.equal(u.groups.length, r.groups.length);
    r.groups.forEach((g, i) => {
      const h = u.groups[i];
      assert.equal(h.entries.length, g.entries.length, g.title);
      assert.deepEqual(h.sections.map((s) => s.entries.length), g.sections.map((s) => s.entries.length), g.title);
    });
    for (const c of [r, u]) for (const s of strings(c)) assert.doesNotMatch(s, /\{[^}]*\|[^}]*\}/);
  }
  const u = valyaevaWifeItem('woman', 'ua');
  assert.equal(u.title, '«Мистецтво бути дружиною і музою» — переказ');
  assert.match(u.groups[2].title, /^Частина I · Розділ 1\./);
  for (const s of strings(u)) assert.doesNotMatch(s, /[ыэёъЫЭЁЪ]/, s.slice(0, 80));
  assert.notEqual(valyaevaWifeItem('woman', 'ru').lead, valyaevaWifeItem('man', 'ru').lead);
  assert.match(valyaevaWifeItem('man', 'ru').lead, /Прочитай, чтобы понять/);
  assert.match(valyaevaWifeItem('man', 'ua').lead, /Прочитай, щоб зрозуміти/);
  assert.doesNotMatch(valyaevaWifeItem('woman', 'ru').lead, /частями|у роботі/);
  assert.match(valyaevaWifeItem('woman', 'en').lead, /^English version in development/);
});

test('Валяева «Жена и муза»: её слова, притчи, стихи и письма — дословно', SKIP, () => {
  const book = valyaevaWifeItem('woman', 'ru');
  const all = JSON.stringify(book);
  for (const q of [
    'Непросто просто быть ЗА мужем.',
    'Обычная семья — это эскалатор, спускающийся вниз. А любовь — на верхней площадке.',
    'Иди домой и ищи путь к сердцу мужа так, как искала путь к сердцу тигра. Теперь ты знаешь, что делать',
    'Проходи, дорогой гость. Моя жена как раз собирается печь пирог…',
    'Подумай — и прости прежде, чем обидеться',
    'Рядом с ней — ведь она в тебя верит',
    'Я получил все, что мне было нужно.',
    'Счастье можно почувствовать только так. И НИКАК иначе',
    'Носить платья и юбки, становиться женственнее с каждым днем.',
  ]) assert.ok(all.includes(q), q);
  const letters = (r) => book.groups.find((g) => g.title.startsWith(`Часть ${r} · Заключение`)).sections.filter((s) => /^Письмо/.test(s.title)).length;
  assert.deepEqual(ROMAN.map(letters), [3, 4, 4, 4, 2, 4], 'письма читательниц в заключениях частей');
  const quiz = book.groups.find((g) => g.title.startsWith('Подарок 2'));
  assert.deepEqual(quiz.sections.filter((s) => /^Часть/.test(s.title)).map((s) => s.entries.length), Array(8).fill(13), 'тест: 8 частей по 12 утверждений + итог');
  assert.equal(book.groups.find((g) => g.title.startsWith('Подарок 3')).sections[0].entries.length, 145);
});

import { BY_KEY } from '../js/photos/catalog.js';
import { readFileSync } from 'node:fs';

test('Валяева «Жена и муза»: своё фото по ключу — чужие кадры «Тайного архива» не сдвигаются', SKIP, () => {
  assert.equal(BY_KEY['archive.valyaevawife.woman'], 158);
  assert.equal(BY_KEY['archive.valyaevawife.man'], 161);
  const archive = readFileSync(new URL('../js/screens/archive/archive.js', import.meta.url), 'utf8');
  assert.match(archive, /byKey\('archive', item\.key\) \?\? fixed\('archive', row\+\+\)/);
  assert.match(archive, /ARCHIVE_BOOKS\.map/);
  assert.deepEqual(ARCHIVE_BOOKS, ['chapman', 'valyaevawoman', 'valyaevawife', 'valyaevamama', 'valyaevacrisis']);
});
