// Расшифровки карт (216–218): у каждого элемента расчёта есть текст на трёх языках, ключи совпадают; 192 креста с именами;
// программы кармического хвоста сходятся со счётом матрицы.
import { test as base } from 'node:test';
import { data, HAVE, fillLibrary } from './library-data.js';
import assert from 'node:assert/strict';
import * as A from '../js/charts/hd/astronomy.js';
import { CHANNELS, ORDER, CENTERS, TYPES, AUTHORITIES, BODIES, PAIR_KINDS, chart, zonedToUtc, angleOf, areas } from '../js/charts/hd/calc.js';
import { CROSSES, crossKey } from '../js/charts/hd/crosses.js';
import { crossName } from '../js/charts/hd/texts.js';
import { countText, lineBand, lineStatus, resourceDigit, resourceLine } from '../js/charts/pythagoras/texts.js';
import { SETS as SCR } from '../js/screens/charts/texts.js';
import { matrix, r22 } from '../js/charts/matrix/calc.js';
import { LINES } from '../js/charts/pythagoras/calc.js';
import { ROLES } from '../js/charts/people.js';

const test = HAVE ? base : base.skip; // тексты — в закрытом репозитории (library-data.js)
await fillLibrary();
const LANGS = ['ru', 'ua', 'en'];
const all3 = HAVE ? Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, await data('charts', l)]))) : null;
/** Набор на трёх языках: { ru, ua, en }. */
const setsOf = (key) => all3 && Object.fromEntries(LANGS.map((l) => [l, all3[l][key]]));
const placesOf = (dir) => all3 && Object.fromEntries(Object.keys(all3.ru).filter((k) => k.startsWith(`${dir}/`) && !k.endsWith('/love')).map((k) => [k.slice(dir.length + 1), setsOf(k)]));
const [HD, MX, PYP, MXP, HDP] = ['hd/texts', 'matrix/texts', 'pythagoras/pair', 'matrix/pair', 'hd/pair'].map(setsOf);
const PY = all3 && Object.fromEntries(LANGS.map((l) => [l, { ...all3[l]['pythagoras/texts'], advice: all3[l]['pythagoras/texts/advice'] }]));
const PLACES = placesOf('matrix/places');
const PAIR_PLACES = placesOf('matrix/pair-places');
const PAIR_LOVE = setsOf('matrix/pair-places/love');

// Все пути ключей (массивы — по длине), чтобы сравнить языки
function shape(o, p = '') {
  if (Array.isArray(o)) return [`${p}[${o.length}]`];
  if (o && typeof o === 'object') return Object.entries(o).flatMap(([k, v]) => shape(v, `${p}.${k}`));
  assert.ok(typeof o === 'string' && o.trim(), `пусто: ${p}`);
  return [p];
}
const sameKeys = (sets, name) => {
  const base = shape(sets.ru).sort();
  for (const l of ['ua', 'en']) assert.deepEqual(shape(sets[l]).sort(), base, `${name}: ${l}`);
};

test('ключи текстов одинаковы в ru / ua / en, пустых строк нет', () => {
  sameKeys(PY, 'Пифагор');
  sameKeys(MX, 'Матрица');
  sameKeys(HD, 'Human Design');
  sameKeys(SCR, 'экран');
});

test('HD: тексты у всех 36 каналов, 64 ворот, типов, авторитетов, центров, 12 профилей, видов пары, планет', () => {
  const T = HD.ru;
  for (const [a, b] of CHANNELS) assert.ok(T.channels[`${a}-${b}`]?.[2], `канал ${a}-${b}`);
  assert.equal(Object.keys(T.channels).length, 36);
  for (const g of ORDER) assert.ok(T.gates[g]?.[1], `ворота ${g}`);
  for (const k of Object.keys(TYPES)) assert.ok(T.types[k]?.strategy && T.types[k].aura, k);
  for (const k of Object.keys(AUTHORITIES)) assert.ok(T.authorities[k]?.howToDecide, k);
  for (const k of Object.keys(CENTERS)) assert.ok(T.centers[k]?.question, k);
  for (const p of ['1/3', '1/4', '2/4', '2/5', '3/5', '3/6', '4/6', '4/1', '5/1', '5/2', '6/2', '6/3']) assert.ok(T.profiles[p], p);
  for (const k of Object.keys(PAIR_KINDS)) assert.ok(T.pairKinds[k], k);
  for (const b of BODIES) assert.ok(T.bodies[b], b);
  for (const k of [0, 1, 2, 3, 4]) assert.ok(T.definition[k], `определённость ${k}`);
  assert.equal(T.types.ManifestingGenerator.signature, 'Удовлетворение');
  assert.equal(T.channels['20-57'][0], 'Мозговой волны');
});

test('HD: 192 креста — у каждых ворот три угла, у каждого имя на трёх языках; канонические сверки', () => {
  assert.equal(Object.keys(CROSSES).length, 64);
  for (const g of ORDER) for (const a of ['right', 'juxta', 'left']) {
    for (const l of ['ru', 'ua', 'en']) assert.ok(crossName(HD[l], crossKey(g, a), a), `${l}: ворота ${g}, ${a}`);
  }
  // правый угол: одно имя на 4 ворот креста
  for (const g of [1, 2, 7, 13]) assert.equal(crossKey(g, 'right'), 'Sphinx');
  for (const g of [10, 15, 25, 46]) assert.equal(crossKey(g, 'right'), 'VesselOfLove');
  for (const g of [6, 11, 12, 36]) assert.equal(crossKey(g, 'right'), 'Eden');
  assert.equal(crossName(HD.en, crossKey(13, 'right'), 'right'), 'Right Angle Cross of the Sphinx');
  // Ра Уру Ху (Солнце 51, профиль 5/1) — Левый угловой крест Горна
  const r = chart(A, zonedToUtc('1948-04-09', '00:14', 'America/Montreal'));
  assert.equal(r.cross[0], 51);
  assert.equal(crossName(HD.ru, crossKey(r.cross[0], r.angle), r.angle), 'Левый угловой крест Горна');
});

test('HD: угол креста по профилю, число областей определённости', () => {
  assert.equal(angleOf('4/1'), 'juxta');
  assert.equal(angleOf('5/1'), 'left');
  assert.equal(angleOf('6/3'), 'left');
  assert.equal(angleOf('2/4'), 'right');
  assert.equal(areas([], {}), 0);
  assert.equal(areas(['Throat', 'G', 'Sacral', 'Root'], { Throat: ['G'], G: ['Throat'], Sacral: ['Root'], Root: ['Sacral'] }), 2);
});

test('Матрица: 22 аркана со всеми полями, точки, возрасты, предназначения, чакры', () => {
  const T = MX.ru;
  for (let n = 1; n <= 22; n += 1) {
    for (const f of ['name', 'essence', 'plus', 'minus', 'love', 'money', 'health', 'howTo']) assert.ok(T.arcana[n]?.[f], `аркан ${n}: ${f}`);
  }
  const r = matrix('1990-05-17');
  for (const k of Object.keys(r.purposes)) assert.ok(T.purposes[k], k);
  for (const row of r.health.rows) assert.ok(T.chakras[row.id], row.id);
  assert.equal(T.ages.length, 8);
  assert.match(T.points.D[1], /Кармическ/);
});

test('Матрица: 22 программы хвоста «Г2-Г1-Г» сходятся со счётом (Г2 кратно 3, Г1 = Г2 + Г)', () => {
  const keys = Object.keys(MX.ru.tails);
  assert.equal(keys.length, 22);
  for (const k of keys) {
    const [g2, g1, g] = k.split('-').map(Number);
    assert.equal(g2 % 3, 0, `${k}: первое кратно трём`);
    assert.equal(r22(g2 + g), g1, `${k}: второе = первое + третье`);
  }
  // настоящая дата даёт хвост в том же порядке: Г2 = Г + Д, Г1 = Г + Г2
  const r = matrix('1990-05-17');
  assert.equal(r.rays.d.x2, r22(r.points.D + r.points.E));
  assert.equal(r.rays.d.x1, r22(r.points.D + r.rays.d.x2));
});

test('Пифагор: текст для любого числа цифр 0…8, все 8 линий по ключам, уровни линий', () => {
  for (const l of ['ru', 'ua', 'en']) {
    for (let d = 1; d <= 9; d += 1) for (let n = 0; n <= 8; n += 1) assert.ok(countText(PY[l], d, n), `${l} ${d}×${n}`);
    for (const [, , id] of LINES) assert.equal(PY[l].lines[id]?.levels.length, 4, `${l} ${id}`);
  }
  assert.match(countText(PY.ru, 1, 3), /Золотая середина/);
  assert.deepEqual([0, 2, 3, 4, 5, 6, 7, 12].map(lineBand), [0, 0, 1, 1, 2, 2, 3, 3]);
});

test('экран: подписи всех ролей на трёх языках', () => {
  for (const l of ['ru', 'ua', 'en']) for (const k of ROLES) assert.ok(SCR[l].roles[k] && SCR[l].groups[k] && SCR[l].with[k], `${l} ${k}`);
});

// Тексты по местам матрицы (229): у каждой ячейки три языка с одинаковыми ключами и текст для всех 22 чисел
test('Матрица, места: хвост, работа, центр, верх, деньги, предназначения, минус, полное описание — 22 числа, ru / ua / en одинаковы', () => {
  for (const [name, sets] of Object.entries(PLACES)) {
    sameKeys(sets, `место ${name}`);
    for (let n = 1; n <= 22; n++) assert.ok(sets.ru.text[n], `${name}: нет числа ${n}`);
  }
});

// ПАРА (владелец 04.12.2026: «в паре — полная расшифровка по цифрам, линиям, ресурсу; Ладини — по каждому разделу;
// Human Design — карты обоих и общая, даже без времени»)

test('пара: тексты Пифагора, Матрицы и Human Design — одинаковые ключи на трёх языках, пустых нет', () => {
  sameKeys(PYP, 'Пифагор пары');
  sameKeys(MXP, 'Матрица пары');
  sameKeys(HDP, 'Human Design пары');
});

test('Пифагор пары: у каждой цифры — смысл в паре, 5 уроков по раскладу и шаги; у каждой линии — 4 расклада; ресурс — 3 уровня', () => {
  const T = PYP.ru;
  for (let d = 1; d <= 9; d++) {
    const x = T.digits[d];
    assert.ok(x.pair && x.steps.length >= 2, `цифра ${d}`);
    for (const st of ['void', 'comp', 'tilt', 'both', 'even']) assert.ok(x.lessons[st], `цифра ${d}: ${st}`);
    for (const lv of ['low', 'mid', 'high']) assert.ok(T.resource.digits[d][lv], `ресурс ${d}: ${lv}`);
  }
  for (const [, , id] of LINES) {
    for (const st of ['high', 'low', 'split', 'even']) assert.ok(T.lines[id].status[st], `линия ${id}: ${st}`);
    for (const lv of ['low', 'mid', 'high']) assert.ok(T.resource.lines[id][lv], `ресурс линии ${id}: ${lv}`);
  }
  assert.equal(lineStatus(6, 5), 'high');
  assert.equal(lineStatus(1, 2), 'low');
  assert.equal(lineStatus(6, 1), 'split');
  assert.equal(lineStatus(3, 4), 'even');
  assert.equal(resourceDigit(1, 4), 'low', 'по две единицы на каждого — мало');
  assert.equal(resourceLine(12), 'high');
  assert.equal(resourceLine(3), 'low');
});

test('Матрица пары: у каждого места — что оно значит для пары и как проходить вместе', () => {
  for (const k of ['center', 'a', 'b', 'c', 'd', 'minus', 'top', 'work', 'money', 'love', 'purpose', 'tail']) {
    const v = MXP.ru.places[k];
    assert.ok(Array.isArray(v) && v.length === 2 && v.every((t) => t.length > 40), `место ${k}`);
  }
});

// Тексты мест для пары (24.12.2026, js/charts/matrix/pair-places/): то же устройство, что у человека, на трёх языках;
// в описаниях — пары, а не «люди, рождённые…» (владелец: «не люди рождённые, а пары с энергией…»)
test('Матрица пары, места: тот же текст «про пару» — ключи как у человека, три языка, 22 числа; «люди, рождённые» не осталось', () => {
  for (const [name, sets] of Object.entries(PAIR_PLACES)) {
    sameKeys(sets, `пара, место ${name}`);
    for (const l of ['ru', 'ua', 'en']) assert.deepEqual(shape(sets[l]).sort(), shape({ ui: PLACES[name][l].ui, text: PLACES[name][l].text, ...(PLACES[name][l].intro ? { intro: PLACES[name][l].intro } : {}) }).sort(), `пара ${name} ${l}: устройство как у человека`);
  }
  sameKeys(PAIR_LOVE, 'пара, любовь');
  for (let n = 1; n <= 22; n++) assert.ok(PAIR_LOVE.ru[n], `любовь: нет числа ${n}`);
  const all = (sets, l) => JSON.stringify(Object.values(sets).map((s) => s[l]));
  assert.doesNotMatch(all(PAIR_PLACES, 'ru'), /Люди,? рожд[её]нн/);
  assert.doesNotMatch(all(PAIR_PLACES, 'ua'), /Люди,? народжен/);
  assert.doesNotMatch(all(PAIR_PLACES, 'en'), /People born/);
  assert.match(PAIR_PLACES.codes.ru.text[21].about[0], /^Пары, созданные в энергиях 21-го кода/);
});

test('Human Design пары: тип пары для всех типов, все 9 центров (определён / открыт), уроки всех видов каналов', () => {
  for (const t of Object.keys(HD.ru.types)) assert.ok(HDP.ru.typeInPair[t], `тип ${t}`);
  for (const c of Object.keys(CENTERS)) assert.ok(HDP.ru.centers[c]?.defined && HDP.ru.centers[c]?.open, `центр ${c}`);
  for (const k of Object.keys(PAIR_KINDS)) assert.ok(HDP.ru.lessons[k], `вид ${k}`);
});

import { birthOf } from '../js/charts/hd/view.js';
test('Human Design без времени и города: 00:00 и пояс телефона, с пометкой; без даты — расчёта нет', () => {
  const b = birthOf({ date: '1986-07-28', time: '', city: { text: '', tz: '' } });
  assert.equal(b.time, '00:00');
  assert.ok(b.noTime && b.noCity && b.tz, 'обе пометки и пояс');
  const full = birthOf({ date: '1984-03-12', time: '14:30', city: { text: 'Киев', tz: 'Europe/Kyiv' } });
  assert.deepEqual([full.time, full.tz, full.noTime, full.noCity], ['14:30', 'Europe/Kyiv', false, false]);
  assert.equal(birthOf({ date: '' }), null);
  // посчитать можно: момент рождения в UTC
  const r = chart(A, zonedToUtc(b.date, b.time, 'Europe/Kyiv'));
  assert.ok(r.type && r.profile, 'карта считается и без времени');
});

import { chartReady } from '../js/library/charts.js';
import * as library from '../js/library/library.js';
test('карта рисуется, когда пришли её тексты: все шесть — после загрузки, под замком — нет', async () => {
  const ids = ['pyth', 'matrix', 'hd', 'pyth-pair', 'matrix-pair', 'hd-pair'];
  for (const id of ids) assert.equal(chartReady(id), true, id);
  library._use({ 'charts.ru': { 'matrix/texts': {}, 'matrix/pair': {}, 'matrix/pair-places/tail': {} } });
  assert.deepEqual(ids.filter(chartReady), ['matrix-pair']);
  await fillLibrary();
});
