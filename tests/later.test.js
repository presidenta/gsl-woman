// Первое открытие (js/later/, владелец 28.12.2026): тяжёлое не грузится со старта, список первого экрана — верный.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { ARCHIVE_BOOKS } from '../js/library/books.js';

const at = (p) => new URL(`../${p}`, import.meta.url);
const src = (p) => readFileSync(at(p), 'utf8');

test('первый экран: немного файлов, список верный, карты и разбор — позже', () => {
  const box = {};
  new Function('self', src('dist/start-list.js'))(box);
  const files = box.GSL_START;
  assert.ok(files.includes('dist/boot.js') && files.some((f) => /main-/.test(f)));
  assert.ok(files.length <= 45, `файлов: ${files.length}`);
  const bytes = files.reduce((n, f) => n + statSync(at(f)).size, 0);
  assert.ok(bytes < 1.5 * 1024 * 1024, `${Math.round(bytes / 1024)} КБ`);
  assert.ok(!files.some((f) => /astronomy|charts-|archive-/.test(f)), 'тяжёлое — через js/later/ (README.md)');
});

test('экран рисуется, когда его раздел загружен: до загрузки — не готов, после — книга на месте', async () => {
  const later = await import('../js/later/later.js');
  assert.equal(later.ready('today'), true);
  for (const r of ['archive', 'charts', 'check']) assert.equal(later.ready(r), false, r);
  await later.load('archive'); // связи нет и копии на телефоне нет — экран откроется с тем, что есть
  assert.equal(later.ready('archive'), true);
  assert.equal(later.ready('archive', true), false, 'тексты ещё нужны — при входе спросим снова');
  const library = await import('../js/library/library.js');
  library._use(Object.fromEntries(ARCHIVE_BOOKS.map((p) => [`${p}.ru`, { groups: [] }])));
  assert.equal(later.ready('archive', true), true);
});

test('стыковка: список — до boot.js, новая сборка встаёт раньше раздела', () => {
  const page = src('index.html');
  const places = ['dist/start-list.js', 'js/later/start.js', 'dist/boot.js'].map((x) => page.indexOf(`src="${x}"`));
  assert.ok(places[0] > 0 && places[0] < places[1] && places[1] < places[2]);
  assert.match(src('js/main.js'), /function enterLater[^}]*renewFor\(\)/);
});

test('файл не доехал — страница открывается ещё раз, ровно один раз; получилось — отметка снята', async () => {
  const { again, fine } = await import('../js/later/again.js');
  const store = new Map();
  let reloads = 0;
  const put = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  const was = ['navigator', 'location', 'sessionStorage'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  try {
    put('navigator', { onLine: true });
    put('location', { reload: () => { reloads += 1; } });
    put('sessionStorage', { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) });
    assert.deepEqual([again('archive'), again('archive'), again('boot')], [true, false, true]);
    fine('archive');
    assert.equal(again('archive'), true);
    assert.equal(reloads, 3);
    fine('boot');
    navigator.onLine = false;
    assert.equal(again('boot'), false, 'без сети не перезагружаем');
    navigator.onLine = true;
    sessionStorage.setItem = () => { throw new Error('закрыто'); };
    assert.equal(again('boot'), false, 'отметка не записалась — без круга');
    assert.equal(reloads, 3);
  } finally {
    for (const [k, d] of was) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k];
  }
  assert.match(src('js/boot.js'), /fine\('boot'\);\s*\} catch \(err\) \{[^}]*if \(!again\('boot'\)\) offerAgain\(\)/);
  assert.match(src('js/main.js'), /again\(name\)\) return;/);
});
