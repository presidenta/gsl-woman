// «Пять путей к сердцу ребёнка» (js/books/kids-heart/), практики в кабинете родителя (js/kids-practice/) и детские
// разделы «Скорой помощи» (js/sos/), 29.11.2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookItem, ladderTop, KIDS_HEART_HREF } from '../js/library/books.js';
import { data, fillLibrary, SKIP } from './library-data.js';
import { content } from '../js/sos/content-ru.js';
import { practiceText } from '../js/kids-practice/texts.js';
import { KIND, weekOf, pastWeeks, vesselOf, hourBy, hoursLast4, choicesOf, countsOf, leadersOf, hasMyChoice, setVessel, toggleHour, addChoice, undoChoice, LANGS } from '../js/kids-practice/practice.js';

await fillLibrary();
const kidsHeartItem = (side, lang = 'ru') => bookItem('kidsheart', side, lang);
const chapmanItem = (side, lang = 'ru') => bookItem('chapman', side, lang);
const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);
const all = (x) => JSON.stringify(x);

test('Книга: все главы по порядку, у каждой есть текст; без заготовок рода', SKIP, () => {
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

test('Книга: «Лестница гнева» — 15 ступеней дословно, сверху вежливость, внизу пассивная агрессия', SKIP, () => {
  const anger = kidsHeartItem('woman').groups.find((g) => g.title.startsWith('Глава 10'));
  const ladder = anger.sections.find((s) => s.title.startsWith('Лестница гнева')).entries;
  assert.equal(ladder.length, 15);
  assert.equal(ladder[0].text, 'Вежливость. Стремление найти решение. Гнев направлен на его источник. Выражается только основная жалоба. Логика.');
  assert.equal(ladder[14].text, 'Пассивная агрессия.');
});

test('Книга: список требований Кэмпбелла к себе — пять пунктов дословно', SKIP, () => {
  const end = kidsHeartItem('woman').groups.find((g) => g.title.startsWith('Заключение'));
  const list = end.sections.find((s) => s.title.startsWith('Требования к себе')).entries.map((e) => e.text);
  assert.equal(list.length, 5);
  assert.equal(list[2], 'Воспитывать ребёнка с любовью. Всегда спрашивать себя: «Что ему нужно?» — и потом пытаться найти разумный ответ.');
  assert.equal(list[4], 'Научить ребёнка владеть своими чувствами и гневом — этой цели нужно достичь к шестнадцати-семнадцати годам.');
});

test('Книга: наказание — без наших правил, Бартон дословно, источники названы', SKIP, () => {
  const g = kidsHeartItem('woman').groups.find((x) => x.title.startsWith('Наказание'));
  const text = all(g);
  assert.doesNotMatch(text, /тренинга GSL|в GSL/);
  assert.match(text, /Марк Бартон/);
  assert.match(text, /«Мама высказать свое недовольство может, но проводить с сыном основательную беседу должен отец»/);
  assert.match(text, /«Если в семье растет девочка, то воспитывать и проводить воспитательные беседы должна мама»/);
  for (const src of [/Гершофф/, /ВОЗ/, /Баумринд/, /Вишняков/]) assert.match(text, src);
  assert.match(text, /бить/i);
  assert.match(text, /Унижать/);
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

// Две «семейные» копии одного хранилища — как два телефона после обмена (circles/)
function family() {
  const store = {};
  let n = 0;
  const api = (me) => ({
    me,
    items: (kind) => Object.values(store).filter((r) => r.kind === kind && !r.deletedAt),
    put: (kind, id, data) => { store[`${kind}/${id}`] = { kind, id, data }; },
    drop: (kind, id) => { delete store[`${kind}/${id}`]; },
    newId: (p) => `${p}-${++n}`,
  });
  return { mom: api('m1'), dad: api('m2') };
}

test('Практики: общие для двух родителей — сосуд недели один, у каждого свой «наш час», выборы складываются', () => {
  const wed = new Date(2026, 10, 25); // среда 25.11.2026
  assert.equal(weekOf(wed), '2026-11-23');
  assert.equal(weekOf(new Date(2026, 10, 29)), '2026-11-23'); // воскресенье — та же неделя
  assert.deepEqual(pastWeeks(2, wed), ['2026-11-16', '2026-11-09']);
  const { mom, dad } = family();
  setVessel(mom, 'k1', 6, wed);
  setVessel(dad, 'k1', 8, wed); // папа поправил — оценка недели одна
  assert.deepEqual(vesselOf(mom.items(KIND), 'k1', '2026-11-23'), { value: 8, by: 'm2' });
  toggleHour(mom, 'k1', wed);
  toggleHour(dad, 'k1', wed);
  toggleHour(dad, 'k1', wed); // папа снял свою отметку
  assert.deepEqual(hourBy(dad.items(KIND), 'k1', '2026-11-23'), ['m1']);
  assert.equal(hoursLast4(dad.items(KIND), 'k1', 'm1', wed), 1);
  addChoice(mom, 'k1', 'time', wed);
  addChoice(dad, 'k1', 'time', new Date(2026, 10, 26));
  addChoice(dad, 'k1', 'gifts', new Date(2026, 10, 27));
  const ch = choicesOf(mom.items(KIND), 'k1');
  assert.equal(countsOf(ch).time, 2);
  assert.deepEqual(leadersOf(ch), ['time']);
  undoChoice(mom, 'k1'); // мама отменяет только свой выбор
  assert.deepEqual(choicesOf(dad.items(KIND), 'k1').map((x) => x.data.lang), ['time', 'gifts']);
  assert.equal(hasMyChoice(mom.items(KIND), 'k1', 'm1'), false);
  assert.deepEqual(leadersOf([]), []);
  for (const lang of ['ru', 'ua', 'en']) {
    const T = practiceText(lang);
    for (const l of LANGS) assert.ok(T.langs[l]);
    assert.equal(T.angerSteps.length, 5);
    assert.ok(T.bookTitle && T.vesselTitle && T.vesselBy && T.hourTitle && T.choiceTitle && T.angerTitle && T.shared);
  }
});

test('Украинский перевод: глава в главу с русским, лестница 15 ступеней, род подставлен; английский — «в разработке»', SKIP, async () => {
  const KIDS_HEART = await data('kidsheart', 'ru');
  const KIDS_HEART_UA = await data('kidsheart', 'ua');
  const shape = (b) => b.groups.map((g) => [(g.entries || []).length, (g.sections || []).map((s) => s.entries.length)]);
  assert.deepEqual(shape(KIDS_HEART_UA), shape(KIDS_HEART));
  const ua = kidsHeartItem('woman', 'ua');
  assert.equal(ua.title, '«П’ять шляхів до серця дитини» — переказ');
  const ladder = ua.groups.flatMap((g) => g.sections || []).find((s) => s.ladder).entries;
  assert.equal(ladder.length, 15);
  assert.equal(ladder[14].text, 'Пасивна агресія.');
  for (const side of ['woman', 'man']) for (const str of strings(kidsHeartItem(side, 'ua'))) assert.doesNotMatch(str, /[{}|]/, `заготовка: ${str.slice(0, 80)}`);
  assert.match(all(kidsHeartItem('man', 'ua')), /я весь твій/);
  assert.match(all(kidsHeartItem('woman', 'ua')), /я вся твоя/);
  assert.match(kidsHeartItem('woman', 'en').lead, /^English version in development/);
  assert.doesNotMatch(ua.lead, /development|розробці/);
  assert.doesNotMatch(chapmanItem('woman', 'ua').lead, /розробці|development/);
  assert.match(chapmanItem('woman', 'en').lead, /^English version in development/);
  assert.doesNotMatch(chapmanItem('woman', 'ru').lead, /розробці|development/);
});

test('«Четыре сезона брака» на украинском: глава в главу с русским, тест 16×4, таблицы сезонов, род подставлен', SKIP, async () => {
  const CHAPMAN = await data('chapman', 'ru');
  const CHAPMAN_UA = await data('chapman', 'ua');
  const shape = (b) => b.groups.map((g) => [(g.entries || []).length, (g.sections || []).map((s) => s.entries.length)]);
  assert.deepEqual(shape(CHAPMAN_UA), shape(CHAPMAN));
  const w = chapmanItem('woman', 'ua');
  assert.equal(w.title, '«Чотири пори року в шлюбі» — переказ');
  const rows = w.groups.find((g) => g.title.startsWith('Розділ 6')).sections.find((s) => s.title.startsWith('Шістнадцять рядків')).entries;
  assert.equal(rows.length, 16);
  for (const r of rows) assert.equal(r.text.split(' · ').length, 4);
  const tables = w.groups.flatMap((g) => g.sections || []).filter((s) => s.title.startsWith('Коротко про пору року'));
  assert.equal(tables.length, 4);
  for (const t of tables) assert.deepEqual(t.entries.map((e) => e.text), ['Емоції', 'Думки', 'Вчинки', 'Клімат стосунків']);
  for (const side of ['woman', 'man']) for (const str of strings(chapmanItem(side, 'ua'))) assert.doesNotMatch(str, /[{}|]/, `заготовка: ${str.slice(0, 80)}`);
  assert.match(all(chapmanItem('woman', 'ua')), /Де я була різкою/);
  assert.match(all(chapmanItem('man', 'ua')), /Де я був різким/);
});
