// «Единая анкета партнёра» (js/anketa/, владелец 26.11.2026): ответы на телефоне, языки любви и интим — без повторов
// (берутся из «Пяти языков любви» и «Карты желаний»), ссылка — на сайт GSL; экраны и стыковка на месте.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { write, read, clearAll } from '../js/core/store.js';
import * as data from '../js/anketa/data.js';
import * as map from '../js/intim/map.js';
import { at } from '../js/anketa/texts.js';

const realFetch = globalThis.fetch;
let sent = [];
beforeEach(() => {
  clearAll();
  sent = [];
  write('account', { token: 't', userId: 'u1', gender: 'female' });
  globalThis.fetch = async (url, init) => {
    sent.push({ url, body: init?.body ? JSON.parse(init.body) : null });
    return { ok: true, status: 200, json: async () => ({ ok: true, token: 'abcdefghijklmnop1234' }) };
  };
});
afterEach(() => { globalThis.fetch = realFetch; });

test('ответ хранится на телефоне; снять — пусто; уходит на сервер', async () => {
  data.set('life.smoke', '-');
  data.set('home.living', 'together');
  assert.equal(data.get('life.smoke'), '-');
  data.set('life.smoke', undefined);
  assert.equal(data.get('life.smoke'), undefined);
  assert.equal(read('anketa').sent, false, 'ещё не отправлено');
  await data.send();
  assert.match(sent[0].url, /\/api\/gsl\/anketa$/);
  assert.deepEqual(sent[0].body.answers, { 'home.living': 'together' });
  assert.equal(read('anketa').sent, true);
});

test('без повторов: интим — отметки «Карты желаний»; языков любви в анкете нет (владелец 05.12.2026: «перегружена»)', () => {
  write('love', { me: 'touch', me2: 'time' });
  map.setMark('touch.kiss', 'yes');
  map.setMark('open.swing', 'maybe');
  const p = data.payload();
  assert.equal(p.answers['life.love'], undefined, 'языки любви в анкету больше не уходят');
  assert.deepEqual(p.intim, { 'touch.kiss': 'yes', 'open.swing': 'maybe' });
  assert.equal(data.loveAuto, undefined);
});

test('карты желаний на телефоне ещё нет — отметки не шлём (сервер оставит прежние)', () => {
  assert.equal('intim' in data.payload(), false);
  map.setMark('touch.kiss', 'yes');
  map.setMark('touch.kiss', 'yes'); // снять — карта есть, но пустая
  assert.deepEqual(data.payload().intim, {});
});

test('ссылка — постоянная, на сайт GSL (из APK и с ПК та же)', async () => {
  const url = await data.link();
  assert.equal(url, 'https://presidenta.github.io/gsl-woman/anketa.html#abcdefghijklmnop1234');
  sent = [];
  assert.equal(await data.link(), url);
  assert.equal(sent.length, 0, 'второй раз — без запроса');
});

test('надписи: итог без процентов, гость — заявка и почта', () => {
  assert.equal(at('totals', { a: 12, b: 3, c: 4 }), 'совпало 12 · попробовать 3 · обсудить 4');
  assert.ok(!/%/.test(at('totals', { a: 1, b: 1, c: 1 })));
  assert.match(at('guestFrom', { name: 'Анна' }), /Анна/);
  assert.ok(at('guestJoin') && at('guestEmail'));
});

test('стыковка: экран #/anketa, стиль, страница гостя, ссылки из «Анкет», «В поиске», «Знакомства», «Мы»', () => {
  const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  assert.match(src('js/main.js'), /router\.define\('anketa', anketaScreen\)/);
  assert.match(src('index.html'), /js\/anketa\/anketa\.css/);
  assert.match(src('anketa.html'), /js\/anketa\/public\.js/);
  assert.match(src('anketa.html'), /noindex/);
  // анкета и сразу под ней — ответы; порядок анкет — очередь (js/surveys-order/, 11.12.2026)
  assert.match(src('js/screens/goals/goals.js'), /const anketa = \[link\('#\/anketa', [^\n]*link\('#\/anketa\?result'/);
  assert.match(src('js/screens/goals/goals.js'), /#\/anketa\?result/);
  assert.match(src('js/screens/search/search.js'), /anketaLink/);
  assert.match(src('js/screens/meet/meet.js'), /anketaLink/);
  // «Мы»: итог «Единой анкеты» — во вкладке «Анкеты» (together/view.js), отдельная строка-дубль убрана (владелец 05.12.2026)
  assert.doesNotMatch(src('js/screens/us/us.js'), /#\/anketa\?result/);
  assert.match(src('js/together/view.js'), /resultView\(p\.result/);
});

test('324: «Интим 18⁺» в анкете — «+ / − / ?», как все блоки, и свои пункты; «−» только для себя', () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const form = read('../js/anketa/form.js');
  assert.match(form, /const TRI_MARK = \{ '\+': 'yes', '\?': 'maybe', '-': 'no' \}/);
  assert.match(form, /toggles\(TRI, MARK_TRI\[intim\.marks\(\)\[key\]\]/);
  assert.doesNotMatch(form, /anketa-seg--two/);
  assert.match(form, /intim\.addOwn \? intimAdd\(s\.key, intim\) : null/);
  const map = read('../js/intim/map.js');
  assert.match(map, /if \(!MARKS\.includes\(a\) \|\| !MARKS\.includes\(b\)\) return null/); // «−» не совпадение
  assert.match(map, /if \(off \|\| !MARKS\.includes\(mark\)\)/); // «−» не уходит в пару
  assert.match(read('../js/anketa/data.js'), /intim: myMarks\(\), shareIntim/); // 327: все отметки, с «−», и согласие
  assert.match(read('../js/screens/anketa/anketa.js'), /own: ownList,\s*addOwn,/);
});

test('327: отметка «−» хранится и уходит в анкету (её видит второй), но совпадением карты не считается', () => {
  assert.equal(map.matchOf('no', 'yes'), null);
  assert.equal(map.matchOf('maybe', 'yes'), 'soft');
  map.setMark('tender.kiss', 'yes');
  map.setMark('tender.hug', 'no');
  assert.equal(map.myMarks()['tender.hug'], 'no');
  assert.deepEqual(data.payload().intim, { 'tender.kiss': 'yes', 'tender.hug': 'no' });
  // согласие показывать интим тем, кто заполнил по ссылке: по умолчанию — нет
  assert.equal(data.payload().shareIntim, false);
  data.setShareIntim(true);
  assert.equal(data.payload().shareIntim, true);
  assert.equal(data.shareIntim(), true);
});
