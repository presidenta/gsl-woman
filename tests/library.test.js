// Закрытые материалы (js/library/, владелец 31.12.2026: «книги вообще не должны скачиваться с сайта»): в открытом сайте их
// текста нет; приходят с сервера один раз, живут на телефоне, стираются при выходе; закрытая глава — без текста.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import * as store from '../js/core/store.js';
import * as library from '../js/library/library.js';
import { bookItem } from '../js/library/books.js';
import { data, SKIP } from './library-data.js';

const ROOT = new URL('../', import.meta.url);

test('в открытых файлах сайта нет ни книг, ни расшифровок, ни анкет', SKIP, async () => {
  const open = [];
  const walk = (dir) => readdirSync(new URL(dir, ROOT)).forEach((n) => {
    if (['.git', 'node_modules', 'assets'].includes(n)) return;
    if (statSync(new URL(dir + n, ROOT)).isDirectory()) walk(`${dir}${n}/`);
    else if (!dir.startsWith('tests')) open.push(readFileSync(new URL(dir + n, ROOT), 'utf8'));
  });
  walk('');
  const all = open.join('\n').replace(/\\n/g, '\n');
  const strings = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);
  for (const pack of ['chapman', 'valyaevawoman', 'valyaevawife', 'valyaevamama', 'valyaevacrisis', 'kidsheart', 'charts', 'quiz-self', 'sheets']) {
    const long = strings(await data(pack, 'ru')).filter((s) => s.length > 160);
    const found = long.filter((s) => all.includes(s.slice(20, 140)));
    assert.ok(found.length <= long.length * 0.05, `${pack}: ${found.length} из ${long.length} — «${found[0]?.slice(0, 80)}»`);
  }
});

test('пакет приходит один раз и открывается без сети; новая версия — сама; выход стирает', async () => {
  store.write('account', { token: 't', userId: 'u1' });
  const phone = new Map();
  const disk = { get: async (k) => structuredClone(phone.get(k)), put: async (k, v) => { phone.set(k, structuredClone(v)); }, clear: async () => phone.clear() };
  let version = 'v1';
  let calls = [];
  globalThis.fetch = async (url) => {
    const path = new URL(url, 'https://x').pathname;
    calls.push(path);
    if (version === 'off') throw new TypeError('offline');
    const body = path.endsWith('/library') ? { versions: { 'chapman.ru': version } }
      : { version, data: { title: version, lead: '', groups: [{ title: 'Глава 1', entries: [], closed: version === 'v1' }] } };
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  library._use({}, disk);
  await library.load(['chapman'], 'ru');
  assert.equal(bookItem('chapman', 'woman', 'ru').groups[0].entries.length, 1, 'глава ещё едет — строка вместо неё');
  let told = 0;
  library.onChange(() => { told += 1; });
  version = 'v2';
  await library.refresh();
  assert.equal(told, 1);
  assert.equal(bookItem('chapman', 'woman', 'ru').title, 'v2');

  version = 'off';
  calls = [];
  library._use({}, disk);
  await library.load(['chapman'], 'ru');
  assert.equal(library.get('chapman', 'ru').title, 'v2');
  assert.deepEqual(calls, [], 'без единого запроса');
  await library.refresh(); // без сети — тихо, всё на месте
  assert.equal(library.get('chapman', 'ru').title, 'v2');

  await library.forget();
  assert.equal(library.get('chapman', 'ru'), null);
  assert.equal(phone.size, 0);
  await assert.rejects(library.load(['chapman'], 'ru'));
});
