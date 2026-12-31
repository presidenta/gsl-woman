import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS } from '../js/locks/texts.js';
import * as data from '../js/locks/data.js';
import { gate } from '../js/locks/gate.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('ключи и замки: надписи — одни ключи на ru / ua / en', () => {
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
});

test('замки выключены — всё открыто, ключей нет, пункт строится как был', () => {
  assert.equal(data.on(), false);
  assert.equal(data.isOpen('charts.pyth'), true);
  assert.equal(data.keys(), 0);
  assert.equal(gate('charts.pyth', () => 'пункт'), 'пункт');
});

test('стыковка: шапка, запуск, вид отдельно, замки в «Красном флаге» и «Картах»', () => {
  assert.match(src('js/main.js'), /locks\.start\(\)/);
  assert.match(src('js/main.js'), /keysButton\(/);
  assert.match(src('styles/app.css'), /js\/locks\/look\/look\.css/);
  assert.match(src('js/screens/redflag/redflag.js'), /gate\(`redflag\.\$\{i \+ 1\}`/);
  for (const id of ['charts.pyth', 'charts.matrix', 'charts.hd', 'charts.pyth-pair', 'charts.matrix-pair', 'charts.hd-pair']) {
    assert.ok(src('js/screens/charts/charts.js').includes(`card('${id.slice(7)}'`), id);
  }
});

test('письма: пять сроков, у каждого замок; одно запечатанное на срок, дата — по сроку', async () => {
  const { SLOTS, composeSlot, openAtForSlot } = await import('../js/letters/letters.js');
  assert.deepEqual(SLOTS, ['6m', '1y', '3y', '5y', '10y']);
  const now = new Date(2027, 0, 31);
  assert.equal(openAtForSlot('6m', now), '2027-07-31');
  assert.equal(openAtForSlot('3y', now), '2030-01-31');
  const a = composeSlot([], { text: 'Привет', slot: '6m' }, now);
  assert.equal(a.slot, '6m');
  assert.equal(composeSlot([a], { text: 'Ещё', slot: '6m' }, now), null, 'на срок — одно запечатанное');
  assert.ok(composeSlot([a], { text: 'Ещё', slot: '1y' }, now));
  assert.match(src('js/letters/letters-view.js'), /gate\(`letter\.\$\{slot\}`/);
});

test('цели: восемь папок по срокам, у каждой замок; цель без срока — в папке «на год»', async () => {
  const { HORIZONS, horizonOf } = await import('../js/goals/horizons.js');
  assert.deepEqual(HORIZONS, ['week', 'month', '3m', '6m', '1y', '3y', '5y', '10y']);
  assert.equal(horizonOf({}), '1y');
  assert.equal(horizonOf({ horizon: 'week' }), 'week');
  assert.match(src('js/screens/goals/goals.js'), /gate\(`goal\.\$\{x\}`/);
});

test('анкета, открытая ключом, — с открытым замком в строке, как все пункты (24.12.2026)', () => {
  const goals = src('js/screens/goals/goals.js');
  assert.match(goals, /if \(locks\.isOpen\(lock\)\) return \[gate\(lock, \(\) => nodes\[id\]\[0\], titles\[id\]\)/);
  const gateSrc = src('js/locks/gate.js');
  assert.ok(gateSrc.includes("'summary, .plate__head, .help__folder-summary'"), 'строка-ссылка анкеты — шапка пункта');
  assert.ok(gateSrc.includes(':scope > .surveys__arrow'), 'замок — перед стрелкой анкеты');
});

test('этап 4: замки в «Первом свидании», «Вопросах», «Комплиментах», «Детях», «Секретных», «Интиме»', async () => {
  const { groupLock } = await import('../js/locks/ids.js');
  assert.equal(groupLock('compliments', 0), 'compliments.1');
  assert.equal(groupLock('kids', 6), 'kids.7');
  assert.equal(groupLock('words', 0), null);
  assert.match(src('js/screens/meet/meet.js'), /gate\(`meet\.\$\{i \+ 1\}`/);
  assert.match(src('js/screens/help/help.js'), /gate\(`questions\.\$\{i \+ 1\}`/);
  assert.match(src('js/kids-guide/kids-guide.js'), /gate\('kids\.book'/);
  assert.doesNotMatch(src('js/secret/secret.js'), /gate\(/, '«Секретные материалы» — без замков: глава в выходные (04.12.2026)');
  for (const id of ['intim.why', 'intim.safety', 'intim.map', 'intim.weekend']) assert.ok(src('js/screens/intim/intim.js').includes(`gate('${id}'`), id);
  assert.match(src('js/screens/intim/intim.js'), /folders\(x\.massage, 'massage', true\)/);
});

test('этап 5: «Тайный архив» — книга по 2 главы, короткий пункт целиком', async () => {
  const { groupLock, itemLock } = await import('../js/locks/ids.js');
  const book = (n) => [{ title: 'Как читать эту книгу' }, ...Array.from({ length: n }, (_, i) => ({ title: `Глава ${i + 1}` }))];
  const plain = (n) => Array.from({ length: n }, (_, i) => ({ title: `Папка ${i + 1}` }));
  // «Как читать» — без замка; главы — по две (владелец 04.12.2026)
  assert.equal(groupLock('book-k6', 0, book(6), true), null, '«Как читать» без замка');
  assert.equal(groupLock('book-k6', 1, book(6), true), 'archive.book-k6.1');
  assert.equal(groupLock('book-k6', 2, book(6), true), 'archive.book-k6.1');
  assert.equal(groupLock('book-k6', 3, book(6), true), 'archive.book-k6.2');
  assert.equal(groupLock('chapman', 18, book(18), true), 'archive.chapman.9');
  assert.equal(groupLock('ua', 1, [{ title: 'Як читати цю книжку' }, { title: 'Розділ 1' }], true), 'archive.ua.1');
  // «Дура с двумя высшими»: вступление и две главы — замок на главах, снаружи нет
  assert.equal(groupLock('book-k4', 1, book(2), true), 'archive.book-k4.1');
  assert.equal(groupLock('book-k4', 2, book(2), true), 'archive.book-k4.1');
  assert.equal(itemLock('book-k4', book(2)), null);
  assert.equal(groupLock('gestalt', 0, plain(11), true), 'archive.gestalt.1', 'книга без «Как читать» — с первой папки');
  assert.equal(groupLock('book-k6', 1, book(6), false), null, 'вне архива книги не делятся');
  assert.equal(itemLock('rules', plain(1)), 'archive.rules');
  assert.equal(itemLock('kpk', plain(2)), 'archive.kpk');
  assert.equal(itemLock('book-k6', book(6)), null);
  assert.match(src('js/screens/archive/archive.js'), /archive: true/);
});

test('«Прикосновения, которые держат близость» (08.12.2026): oneLock — один замок на всю статью, хоть папок и 11', async () => {
  const { groupLock, itemLock } = await import('../js/locks/ids.js');
  const plain = (n) => Array.from({ length: n }, (_, i) => ({ title: `Папка ${i + 1}` }));
  assert.equal(itemLock('touch', plain(11), true), 'archive.touch', 'снаружи — один замок');
  for (let i = 0; i < 11; i++) assert.equal(groupLock('touch', i, plain(11), true, true), null, `папка ${i + 1} — без своего замка`);
  assert.equal(itemLock('touch', plain(11)), null, 'без признака — книга, как раньше');
  // признак доходит из данных пункта до экрана
  assert.match(src('js/screens/archive/archive.js'), /itemLock\(item\.key, item\.groups, item\.oneLock\)/);
  assert.match(src('js/screens/help/help.js'), /groupLock\(item\.key, i, item\.groups, archive, item\.oneLock\)/);
  // фото плашки — по ключу, не по месту в ряду: у неё — она обнимает его, у него — он её
  const { BY_KEY } = await import('../js/photos/catalog.js');
  assert.equal(BY_KEY['archive.touch.woman'], 159);
  assert.equal(BY_KEY['archive.touch.man'], 52);
  assert.match(src('js/screens/archive/archive.js'), /byKey\('archive', item\.key\) \?\? fixed\('archive', row\+\+\)/);
  // новость о новинке — для всех
  const { APP_NEWS } = await import('../js/news/items.js');
  const n = APP_NEWS.find((x) => x.id === 'app-325-touch');
  assert.ok(n && n.text.ru.includes('Прикосновения, которые держат близость') && n.text.ua && n.text.en);
  // вторая новость — раздел теперь и на украинском (08.12.2026), с украинским названием
  const ua = APP_NEWS.find((x) => x.id === 'app-326-touch-ua');
  assert.ok(ua && ua.text.ua.includes('Дотики, що тримають близькість') && /украинском/.test(ua.text.ru) && /Ukrainian/.test(ua.text.en));
});

test('415: памятка «Когда задание не подходит» — без замка у всех (владелец 28.12.2026)', async () => {
  const { itemLock } = await import('../js/locks/ids.js');
  assert.equal(itemLock('notfit', [{ title: 'Одна папка' }]), null);
});

test('416: ключ за каждый рабочий день — у неё и у него: про «2 дня подряд» нигде ни слова, на трёх языках', () => {
  for (const lang of ['ru', 'ua', 'en']) {
    for (const [k, v] of Object.entries(PACKS[lang])) assert.doesNotMatch(v, /подряд|поспіль|in a row|(из|з|of) 2/i, `${lang}.${k}`);
    assert.match(PACKS[lang].keysLead, /5/, lang);
    // Слова общие для обеих частей — без рода
    assert.doesNotMatch(PACKS[lang].keysLead, /отметила|отметил |позначила|позначив/, lang);
  }
  for (const f of ['keys', 'strip', 'data']) assert.doesNotMatch(src(`js/locks/${f}.js`), /streak/, f);
});

test('день без связи: сервер узнаёт обо всех отмеченных днях за неделю, по порядку и один раз (28.12.2026)', () => {
  const now = new Date(2026, 11, 28, 9);
  const at = (d, h = 12) => ({ createdAt: new Date(2026, 11, d, h).toISOString() });
  const days = (list, last) => data.daysToReport(list, last, now);
  assert.deepEqual(days([at(28), at(26), at(27), at(26, 20)], '2026-12-25'), ['2026-12-26', '2026-12-27', '2026-12-28']);
  assert.deepEqual(days([at(26), at(28)], '2026-12-28'), [], 'уже сказано');
  assert.deepEqual(days([at(10), at(21), at(29)], null), ['2026-12-21'], 'дальше недели и завтра — нет');
  assert.deepEqual(days(null, null), []);
});
