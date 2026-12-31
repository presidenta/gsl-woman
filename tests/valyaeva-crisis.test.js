// «Женщина, которая приручила кризис» — пересказ (тексты — на сервере, js/library/): вся книга, ru + ua (владелец 23.12.2026: «Делай эту книжку тоже на 2 языках. И выкладывай»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bookItem, ARCHIVE_BOOKS } from '../js/library/books.js';
import { fillLibrary, SKIP } from './library-data.js';
import { BY_KEY } from '../js/photos/catalog.js';

const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);

const valyaevaCrisisItem = (side, lang = 'ru') => bookItem('valyaevacrisis', side, lang);
await fillLibrary();

test('Валяева «Кризис»: вся книга по порядку — предисловие, 13 глав, два послесловия, приложение с 41 способом', SKIP, () => {
  const w = valyaevaCrisisItem('woman', 'ru');
  assert.equal(w.key, 'valyaevacrisis');
  assert.match(w.byline, /Пересказ книги Ольги Валяевой «Женщина, которая приручила кризис»/);
  assert.match(w.byline, /не сама книга/);
  const t = w.groups.map((g) => g.title);
  assert.equal(t[0], 'Предисловие автора');
  for (let n = 1; n <= 13; n++) assert.ok(t[n].startsWith(`Глава ${n}.`), `${t[n]} — ждали главу ${n}`);
  assert.deepEqual(t.slice(14), ['Послесловие. Зачем нужны трудные времена?', 'И ещё одно послесловие', 'Приложение. 41 способ проживания негативных эмоций']);
  for (const g of w.groups) assert.ok(g.entries.length && g.sections.length, g.title);
  const appx = w.groups.at(-1).sections.filter((s) => s.list === 'ol').map((s) => s.entries.length);
  assert.deepEqual(appx, [13, 28], '13 деструктивных + 28 конструктивных = 41');
  assert.equal(w.groups.find((g) => g.title.startsWith('Глава 7.')).sections[0].entries.length, 41, '41 бесплатный способ наполниться');
});

test('Валяева «Кризис»: украинская книга — та же, розділ у розділ; без русских букв; у мужчины своё вступление', SKIP, () => {
  for (const side of ['woman', 'man']) {
    const r = valyaevaCrisisItem(side, 'ru');
    const u = valyaevaCrisisItem(side, 'ua');
    assert.equal(u.groups.length, r.groups.length);
    r.groups.forEach((g, i) => {
      const h = u.groups[i];
      assert.equal(h.entries.length, g.entries.length, g.title);
      assert.deepEqual(h.sections.map((s) => s.entries.length), g.sections.map((s) => s.entries.length), g.title);
    });
    for (const c of [r, u]) for (const s of strings(c)) assert.doesNotMatch(s, /\{[^}]*\|[^}]*\}/);
  }
  const u = valyaevaCrisisItem('woman', 'ua');
  assert.equal(u.title, '«Жінка, яка приборкала кризу» — переказ');
  assert.match(u.groups[1].title, /^Розділ 1\./);
  for (const s of strings(u)) assert.doesNotMatch(s, /[ыэёъЫЭЁЪ]/, s.slice(0, 80));
  assert.match(valyaevaCrisisItem('man', 'ru').lead, /Прочитай, чтобы понять/);
  assert.match(valyaevaCrisisItem('man', 'ua').lead, /Прочитай, щоб зрозуміти/);
  assert.match(valyaevaCrisisItem('woman', 'en').lead, /^English version in development/);
});

test('Валяева «Кризис»: её слова и истории — дословно; Писание по-украински — по Огиенко', SKIP, () => {
  const all = JSON.stringify(valyaevaCrisisItem('woman', 'ru'));
  for (const q of [
    'Эта книга написана в экстренном порядке',
    'Они стали сильными, но перестали быть женщинами. Они разучились доверять, верить и любить',
    'Потому что спасет этот мир не красота, а женская сила',
    'Кризис есть — это раз. Кризис — это хорошо — это два.',
    'У Бога нет других рук, кроме наших',
    'Спасти нас может только Бог. Но мы должны Ему показать, что мы готовы и со своей стороны хоть что-то сделать',
    'Для меня кризиса больше нет. В нашей семье это слово теперь под запретом.',
  ]) assert.ok(all.includes(q), q);
  const ua = JSON.stringify(valyaevaCrisisItem('woman', 'ua'));
  assert.ok(ua.includes('Просіть і буде вам дано, шукайте і знайдете, стукайте і відчинять вам'));
  assert.ok(ua.includes('Погляньте на польові лілеї, як зростають вони, не працюють, ані не прядуть'));
});

test('Валяева «Кризис»: по правилам владельца — ни слова о прививках, расстановок в заданиях нет, рекламы нет', SKIP, () => {
  for (const lang of ['ru', 'ua']) {
    const book = valyaevaCrisisItem('woman', lang);
    for (const s of strings(book)) assert.doesNotMatch(s, /прививк|вакцин|щеплен(ня|ь|ням|нях)\b/i, s.slice(0, 80));
    const tasks = book.groups.flatMap((g) => g.sections.filter((s) => /^Практика/.test(s.title)));
    for (const s of strings(tasks)) assert.doesNotMatch(s, /расстанов|розстанов|Хеллинг|Геллінг/i, s.slice(0, 80));
    assert.doesNotMatch(JSON.stringify(book), /0108\.ru|marafon\.ru|Марафон женственности|tobewoman/i);
  }
});

test('Валяева «Кризис»: своё фото по ключу и место в «Тайном архиве» — после «Мамы»', SKIP, () => {
  assert.equal(BY_KEY['archive.valyaevacrisis.woman'], 157);
  assert.equal(BY_KEY['archive.valyaevacrisis.man'], 40);
  const archive = readFileSync(new URL('../js/screens/archive/archive.js', import.meta.url), 'utf8');
  assert.match(archive, /ARCHIVE_BOOKS\.map/);
  assert.deepEqual(ARCHIVE_BOOKS, ['chapman', 'valyaevawoman', 'valyaevawife', 'valyaevamama', 'valyaevacrisis']);
});
