import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS } from '../js/news/texts.js';
import * as news from '../js/news/news.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('новости: надписи — одни ключи на ru / ua / en', () => {
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
});

test('новости: новое в приложении есть сразу; ключ и открытый замок попадают в ленту сверху', () => {
  const before = news.all().length;
  assert.ok(before >= 1);
  assert.ok(news.unread() >= 1);
  news.fromLocks('female')({ kind: 'key' });
  news.fromLocks('male')({ kind: 'opened', title: 'Цель на неделю' });
  assert.equal(news.all().length, before + 2);
  const mine = news.all().filter((n) => n.id.startsWith('n')); // свои события, новые сверху
  assert.match(mine[0].text, /Цель на неделю/);
  assert.match(mine[1].text, /заработала ключ/);
});

test('новости: ключ — с подсказкой «рекомендуем открыть» и кнопкой «Открыть ключом»; чат считается в колокольчик', () => {
  news.fromLocks('female', () => ['Деньги и роли в паре', 'Цель на месяц'])({ kind: 'key' });
  const item = news.all().find((n) => n.id.startsWith('n'));
  assert.match(item.text, /Рекомендуем открыть: «Деньги и роли в паре», «Цель на месяц»/);
  assert.equal(item.act, 'keys');
  const before = news.unread();
  news.setChat(() => 2);
  assert.match(src('js/news/news.js'), /unread\(\) \+ chatCount\(\)/, 'колокольчик красный и от чата');
  news.setChat(() => 0);
  assert.equal(news.unread(), before);
  assert.match(src('js/main.js'), /news\.setChat\(\(\) => circles\.unread\(\)\.length\)/);
  assert.match(src('js/main.js'), /news\.setAction\('keys'/);
});

test('стыковка: колокольчик на кружке календаря, новости — верх календаря, события замков, ключи в «Квесте»', () => {
  assert.match(src('js/main.js'), /news\.decorate\(cycle\.headerButton\(\)\)/);
  assert.match(src('js/main.js'), /cycle\.setTop\(news\.block\)/);
  assert.match(src('js/cycle/cycle.js'), /cycle-fold/);
  assert.match(src('js/main.js'), /locks\.onEvent\(news\.fromLocks/);
  assert.match(src('index.html'), /js\/news\/news\.css/);
  assert.match(src('js/screens/path/path.js'), /keyStrip\(/);
});

test('новости: «Очистить» обнуляет экран, «История» хранит всё; новое после очистки — снова на экране (05.12.2026)', () => {
  news.fromLocks('female')({ kind: 'opened', title: 'До очистки' });
  const total = news.all().length;
  assert.ok(news.fresh().length >= 1);
  news.clearScreen(new Date(Date.now() + 1000));
  assert.equal(news.fresh().length, 0, 'экран пуст');
  assert.equal(news.all().length, total, 'в истории всё осталось');
  // Новость позже очистки — на экране
  const later = new Date(Date.now() + 5000).toISOString();
  const orig = Date.prototype.toISOString;
  Date.prototype.toISOString = function () { return later; };
  try { news.fromLocks('female')({ kind: 'opened', title: 'После очистки' }); } finally { Date.prototype.toISOString = orig; }
  assert.deepEqual(news.fresh().map((n) => n.text), ['Тебе открыто: После очистки']);
  assert.equal(news.all().length, total + 1);
  assert.match(src('js/ui/sheet.js'), /sheet__actions/, 'кнопки — в шапке листа рядом с крестиком');
  assert.match(src('js/cycle/cycle.js'), /actions: head\.actions/);
});
