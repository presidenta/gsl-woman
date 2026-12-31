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
  assert.match(src('styles/app.css'), /js\/news\/news\.css/);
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

test('«Очистить» прячет только то, что было на экране: новость приложения с одной датой после очистки — на экране (08.12.2026)', async () => {
  const { write, remove } = await import('../js/core/store.js');
  // Как было у владельца: прежняя очистка по времени сегодня, а новость приложения — с одной датой того же дня
  remove('news-hidden');
  const today = new Date().toISOString().slice(0, 10);
  write('news-cleared', `${today}T08:00:00.000Z`);
  const { APP_NEWS } = await import('../js/news/items.js');
  APP_NEWS.unshift({ id: 'test-today', at: today, text: { ru: 'Новинка сегодня', ua: 'Новинка сьогодні', en: 'New today' } });
  try {
    assert.ok(news.fresh().some((n) => n.id === 'test-today'), 'новость дня очистки видна сразу, без «Истории»');
    // Очистили по-новому — запомнено, что было на экране
    news.clearScreen();
    assert.equal(news.fresh().length, 0);
    // Пришла новость администратора — сразу на экране, сверху
    write('news-server', [{ id: 'abc', at: new Date().toISOString(), title: 'Встреча в субботу', body: 'Онлайн в 19:00', link: 'https://example.com', media: [{ id: 'm1', kind: 'photo', w: 1200, h: 800 }, { id: 'm2', kind: 'video', w: 1280, h: 720 }] }]);
    const top = news.fresh();
    assert.deepEqual(top.map((n) => n.id), ['s-abc']);
    assert.equal(top[0].title, 'Встреча в субботу');
    assert.equal(top[0].media.length, 2);
    assert.ok(news.all().some((n) => n.id === 'test-today'), 'в «Истории» — всё');
  } finally {
    APP_NEWS.shift();
    remove('news-server');
  }
});

test('новости администратора: сервер, адрес файлов, стыковка и показ фото и видео', async () => {
  const server = await import('../js/news/server.js');
  assert.match(server.mediaUrl('x-1'), /\/api\/gsl\/news\/media\/x-1$/);
  assert.match(src('js/news/server.js'), /request\('\/api\/gsl\/news'\)/);
  assert.match(src('js/main.js'), /news\.startServer\(\)/);
  assert.match(src('js/news/news.js'), /h\('video', \{ class: 'news__video'/);
  assert.match(src('js/news/news.js'), /h\('img', \{ class: 'news__photo'/);
  // Политика страницы пускает фото и видео с сервера
  assert.match(src('index.html'), /img-src [^;]*https:\/\/game\.coreviaflow\.com/);
  assert.match(src('index.html'), /media-src [^;]*https:\/\/game\.coreviaflow\.com/);
});
