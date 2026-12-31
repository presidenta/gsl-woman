// «Скорая помощь для пары» (js/sos/) и книга Чепмена своими словами (js/books/chapman/), 29.11.2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../js/sos/content-ru.js';
import { sosText } from '../js/sos/texts.js';
import { bookItem } from '../js/library/books.js';
import { fillLibrary, SKIP } from './library-data.js';

const all = (x) => JSON.stringify(x);
// только строки текста — без скобок самого JSON
await fillLibrary();
const chapmanItem = (side) => bookItem('chapman', side, 'ru');
const strings = (x) => (Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : typeof x === 'string' ? [x] : []);

test('Скорая помощь: у обеих частей — красные разделы «живой человек», «Панические атаки», «безопасность»', () => {
  for (const side of ['woman', 'man']) {
    const { groups } = content(side);
    const red = groups.filter((g) => g.alarm).map((g) => g.title);
    assert.equal(red[0], 'Если накрыло сильно — звони за помощью');
    assert.equal(red[1], 'Панические атаки. Что делать? Скорая помощь');
    assert.ok(red[2].startsWith('Когда это уже не ссора'));
    assert.equal(groups[0].alarm, true, 'первым — живой человек');
    const panic = groups.find((g) => g.title.startsWith('Панические атаки'));
    const titles = panic.sections.map((s) => s.title).join(' | ');
    assert.match(titles, /Взрослому/);
    assert.match(titles, /Детям/);
    for (const g of groups) assert.ok(g.by && g.by.length > 40, `подпись автора у «${g.title}»`);
  }
});

test('Скорая помощь: партнёр подставлен по части, без скобок-заготовок; у мужчины — свои разделы и мужской род', () => {
  const w = content('woman');
  const m = content('man');
  for (const c of [w, m]) for (const str of strings(c)) assert.doesNotMatch(str, /\{[^}]*\}|\(а\)/, `осталась заготовка: ${str.slice(0, 80)}`);
  assert.match(all(w), /Он ничего не хочет делать/);
  assert.match(all(m), /Она ничего не хочет делать/);
  assert.ok(m.groups.some((g) => g.title.startsWith('Роберт Гловер')));
  assert.ok(!w.groups.some((g) => g.title.startsWith('Роберт Гловер')));
  assert.ok(w.groups.some((g) => g.title === 'Павел Раков — женщине, когда в паре буря'));
  assert.ok(m.groups.some((g) => g.title === 'Павел Раков — мужчине, когда в паре буря'));
  assert.doesNotMatch(all(m), /спокойна сама|я тебя обняла|Я почувствовала…|тебе самой|Ты не виновата/);
});

test('Скорая помощь: только международные номера — без стран (владелец 29.11.2026: «международный сайт»)', () => {
  for (const side of ['woman', 'man']) {
    const text = all(content(side));
    assert.doesNotMatch(text, /Украин|Росси|7333|8-800|116 123|10[23]/);
    assert.match(text, /112/);
    assert.match(text, /findahelpline\.com/);
  }
});

test('Скорая помощь: надписи плашки на трёх языках, у каждой части свои фразы-якоря', () => {
  for (const lang of ['ru', 'ua', 'en']) {
    const T = sosText(lang);
    assert.ok(T.title && T.intro && T.lead.woman && T.lead.man);
    assert.notEqual(T.lead.woman, T.lead.man);
  }
});

test('Чепмен: тест дословно — 16 строк по 4 слова; таблицы четырёх сезонов; у мужчины мужской род', SKIP, () => {
  const w = chapmanItem('woman');
  const test6 = w.groups.find((g) => g.title.startsWith('Глава 6'));
  const rows = test6.sections.find((s) => s.title.startsWith('Шестнадцать строк')).entries;
  assert.equal(rows.length, 16);
  for (const r of rows) assert.equal(r.text.split(' · ').length, 4);
  assert.equal(rows[0].text, 'подавленность · возбуждение · удовлетворение · неуверенность');
  assert.equal(rows[15].text, 'нежелание прощать · готовность меняться · терпимость к недостаткам · разлука');
  const tables = w.groups.flatMap((g) => g.sections || []).filter((s) => s.title.startsWith('Коротко о сезоне'));
  assert.equal(tables.length, 4);
  for (const t of tables) assert.deepEqual(t.entries.map((e) => e.text), ['Эмоции', 'Мысли', 'Поступки', 'Климат отношений']);
  const m = chapmanItem('man');
  for (const c of [w, m]) for (const str of strings(c)) assert.doesNotMatch(str, /[{}|]/, `осталась заготовка рода: ${str.slice(0, 80)}`);
  assert.match(all(w), /Где я была резкой/);
  assert.match(all(m), /Где я был резким/);
  assert.match(all(m), /Я почувствовал…, когда…/);
});

test('Скорая помощь на украинском: те же разделы и пункты, что в русской; «Що робити?» обычным цветом; род подставлен', async () => {
  const { contentUa } = await import('../js/sos/content-ua.js');
  const shape = (c) => c.groups.map((g) => [!!g.alarm, !!g.link, (g.entries || []).length, (g.sections || []).map((s) => s.entries.length)]);
  for (const side of ['woman', 'man']) {
    const ru = content(side);
    const ua = contentUa(side);
    assert.deepEqual(shape(ua), shape(ru));
    for (const str of strings(ua)) assert.doesNotMatch(str, /\{[^}]*\}|\(а\)/, `заготовка: ${str.slice(0, 80)}`);
    const panic = ua.groups.find((g) => g.title.startsWith('Панічні атаки'));
    assert.equal(panic.calm, 'Що робити?');
    assert.ok(panic.title.includes(panic.calm));
    assert.doesNotMatch(all(ua), /Украин|Росси|8-800|7333/);
  }
  assert.equal(content('woman').groups.find((g) => g.title.startsWith('Панические')).calm, 'Что делать?');
  assert.match(all(contentUa('woman')), /Він нічого не хоче робити/);
  assert.match(all(contentUa('man')), /Вона нічого не хоче робити/);
  assert.match(all(contentUa('man')), /Я зірвався на дитину/);
  assert.match(all(contentUa('woman')), /Я зірвалася на дитину/);
  assert.equal(sosText('ua').langNote, '');
});

test('Скорая помощь: «Если накрыло эмоциями» по Валяевой — у женщины после «сначала тело», 28 способов, страх, письмо обиды', async () => {
  const { contentUa } = await import('../js/sos/content-ua.js');
  for (const c of [content('woman'), contentUa('woman')]) {
    const i = c.groups.findIndex((g) => /Валя[еє]в/.test(g.by));
    assert.ok(i > 0 && /сначала тело|спершу тіло/i.test(c.groups[i - 1].title), 'сразу после «сначала тело»');
    const [first, bad, ways, fear, letter] = c.groups[i].sections;
    assert.equal(ways.entries.length, 28, 'конструктивные способы 14–41');
    assert.equal(bad.entries.length, 11);
    assert.ok(first && fear && letter);
    assert.match(all(fear), /— И что тогда\?|— І що тоді\?/);
    assert.match(all(letter), /Я люблю тебя|Я люблю тебе/);
    assert.match(all(letter), /Я отпускаю тебя|Я відпускаю тебе/);
  }
  assert.match(all(content('woman')), /«Да, я сейчас очень злюсь\. И это нормально»/);
  assert.match(all(content('woman')), /«Цель письма — отмыть от грязи конкретной обиды свою душу\. Не переделать мужа, а самой очиститься»/);
  assert.ok(!content('man').groups.some((g) => /Валя[еє]в/.test(g.by)), 'у мужчины раздела нет');
});

test('Скорая помощь на английском: те же разделы и пункты, что в русской, без русских букв и заготовок; партнёр по части', async () => {
  const { contentEn } = await import('../js/sos/content-en.js');
  const shape = (c) => c.groups.map((g) => [!!g.alarm, g.link?.href, g.list, (g.entries || []).map((e) => !!e.note), (g.sections || []).map((s) => [s.list, s.entries.map((e) => [!!e.note, e.sub?.length])])]);
  for (const side of ['woman', 'man']) {
    const en = contentEn(side);
    assert.deepEqual(shape(en), shape(content(side)));
    for (const str of strings(en)) assert.doesNotMatch(str, /[А-Яа-яЁёІіЇїЄє]|\{[^}]*\}/, `осталось: ${str.slice(0, 80)}`);
    for (const g of en.groups) if (g.calm) assert.ok(g.title.includes(g.calm));
    assert.match(all(en), /112/);
    assert.match(all(en), /findahelpline\.com/);
  }
  assert.match(all(contentEn('woman')), /He won’t do anything/);
  assert.match(all(contentEn('man')), /She won’t do anything/);
  assert.equal(sosText('en').langNote, '');
});
