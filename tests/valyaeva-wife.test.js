// «Искусство быть женой и музой» — пересказ (js/books/valyaeva-wife/, 22.12.2026). Выходит частями: сейчас часть I.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valyaevaWifeItem } from '../js/books/valyaeva-wife/index.js';
import { PARTS_DONE } from '../js/books/valyaeva-wife/ru.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);

test('Валяева «Жена и муза»: предисловие, главы части I по порядку, заключение; подпись «пересказ»; заготовок рода не осталось', () => {
  const w = valyaevaWifeItem('woman', 'ru');
  const m = valyaevaWifeItem('man', 'ru');
  assert.equal(w.key, 'valyaevawife');
  assert.match(w.byline, /Пересказ книги Ольги Валяевой «Искусство быть женой и музой»/);
  assert.match(w.byline, /не сама книга/);
  assert.ok(w.groups[0].title.startsWith('Предисловие'));
  const nums = w.groups.filter((g) => g.title.startsWith('Часть I · Глава')).map((g) => Number(g.title.match(/Глава (\d+)\./)[1]));
  assert.deepEqual(nums, Array.from({ length: 10 }, (_, i) => i + 1), 'главы 1–10 части I подряд');
  assert.match(w.groups.find((g) => /Часть I · Заключение/.test(g.title)).title, /Зачем нужна эта книга/);
  for (const g of w.groups) assert.ok(g.entries.length && g.sections.length, g.title);
  for (const c of [w, m]) for (const s of strings(c)) assert.doesNotMatch(s, /\{[^}]*\|[^}]*\}/);
  assert.notEqual(w.lead, m.lead, 'у мужчины своё вступление');
  assert.match(m.lead, /Прочитай, чтобы понять/);
});

test('Валяева «Жена и муза»: пока книга не дописана — честная подпись; ua и en — с пометкой', () => {
  assert.equal(PARTS_DONE, 1);
  assert.match(valyaevaWifeItem('woman', 'ru').lead, /^Пересказ выходит частями: сейчас — предисловие и часть I из шести\./);
  assert.match(valyaevaWifeItem('woman', 'ua').lead, /^Український переклад — у роботі/);
  assert.match(valyaevaWifeItem('woman', 'en').lead, /^English version in development/);
});

test('Валяева «Жена и муза»: её слова, притча и письма — дословно', () => {
  const all = JSON.stringify(valyaevaWifeItem('woman', 'ru'));
  for (const q of [
    'Я тебя больше не люблю',
    'Обычная семья — это эскалатор, спускающийся вниз. А любовь — на верхней площадке.',
    'Опция рыцарства активируется автоматически, если рядом появляется принцесса',
    'Иди домой и ищи путь к сердцу мужа так, как искала путь к сердцу тигра. Теперь ты знаешь, что делать',
    'за любые свои отношения вы несете 100% ответственности',
    'Не “мне должны”, а “я могу”, понимаете?',
  ]) assert.ok(all.includes(q), q);
  // письма читательниц — целиком, подписаны
  const end = valyaevaWifeItem('woman', 'ru').groups.at(-1);
  assert.deepEqual(end.sections.filter((s) => /^Письмо/.test(s.title)).map((s) => s.title.match(/Письмо (\S+)/)[1]), ['Алёны,', 'Виктории,', 'Дарьи,']);
});

import { BY_KEY } from '../js/photos/catalog.js';
import { readFileSync } from 'node:fs';

test('Валяева «Жена и муза»: своё фото по ключу — чужие кадры «Тайного архива» не сдвигаются', () => {
  assert.equal(BY_KEY['archive.valyaevawife.woman'], 158);
  assert.equal(BY_KEY['archive.valyaevawife.man'], 161);
  const archive = readFileSync(new URL('../js/screens/archive/archive.js', import.meta.url), 'utf8');
  assert.match(archive, /byKey\('archive', item\.key\) \?\? fixed\('archive', row\+\+\)/);
  assert.match(archive, /valyaevaWomanItem\(side\.get\(\), ctx\.lang\), valyaevaWifeItem\(side\.get\(\), ctx\.lang\)/);
});
