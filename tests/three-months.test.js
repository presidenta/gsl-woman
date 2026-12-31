import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../js/core/store.js';
import * as clock from '../js/core/clock.js';
import { takeBatch } from '../js/core/batch.js';
import { localDay, isoDate } from '../js/core/dates.js';

/* Что нашёл проход трёх месяцев за женщину и за мужчину (27.12.2026) — чтобы не вернулось. */

/** Хранилище телефона с пределом в знаках — как настоящее. */
function phone(limit) {
  const m = new Map();
  return {
    limit,
    get length() { return m.size; },
    key: (i) => [...m.keys()][i],
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem(k, v) {
      let n = String(v).length;
      for (const [k2, v2] of m) if (k2 !== k) n += v2.length;
      if (n > this.limit) throw new Error('QuotaExceededError');
      m.set(k, String(v));
    },
    removeItem: (k) => m.delete(k),
  };
}

test('место на телефоне кончилось: запись видна на экране и сама ложится на диск, когда место появилось', () => {
  const disk = phone(60);
  store._useBackend(disk);
  store.write('entries', [1]);
  store.write('entries', 'я'.repeat(100));
  assert.equal(store.read('entries'), 'я'.repeat(100), 'раньше отсюда возвращалось старое [1]');
  assert.equal(store.readShared('entries'), 'я'.repeat(100));
  assert.equal(disk.getItem('gsl-woman:entries'), '[1]');
  assert.equal(store.writeQuiet('entries', 'я'.repeat(100)), false, 'то же самое — тишина');
  disk.limit = 1000;
  store.write('other', 1);
  assert.equal(disk.getItem('gsl-woman:entries'), JSON.stringify('я'.repeat(100)));
  store.remove('entries');
  assert.equal(store.read('entries', null), null);
  store._useBackend(null);
});

test('пачка: не больше числа записей и размера; одна большая запись всё равно уходит', () => {
  const list = Array.from({ length: 700 }, (_, i) => ({ id: i }));
  assert.equal(takeBatch(list, 300).length, 300);
  const heavy = Array.from({ length: 10 }, () => ({ t: 'я'.repeat(50_000) })); // по 100 КБ
  assert.equal(takeBatch(heavy, 300).length, 6);
  assert.equal(takeBatch([{ t: 'я'.repeat(900_000) }, { t: 1 }], 300).length, 1);
  assert.deepEqual(takeBatch([], 300), []);
});

test('часы телефона врут на час — время правки по серверу; мелкая разница — дорога ответа, не трогаем', () => {
  clock.tell(new Date(Date.now() - 3_600_000).toISOString());
  assert.ok(Math.abs(Date.parse(clock.stamp()) - (Date.now() - 3_600_000)) < 50);
  clock.tell(new Date(Date.now() + 200).toISOString());
  assert.ok(Math.abs(Date.parse(clock.stamp()) - Date.now()) < 50);
  clock.tell(undefined);
  assert.ok(Math.abs(Date.parse(clock.stamp()) - Date.now()) < 50);
});

test('сделано после полуночи — это сегодня, а не вчера по Гринвичу', () => {
  const night = new Date(2026, 11, 28, 0, 30);
  assert.equal(localDay(night.toISOString()), '2026-12-28');
  assert.equal(localDay('2026-12-28'), '2026-12-28');
  assert.equal(localDay(new Date().toISOString()), isoDate());
});

test('отметил уровень, потом записал подробно — одна запись за день, а не две', async () => {
  const journal = await import('../js/journal/journal.js');
  store.clearAll();
  const mark = journal.add({ day: 5, kind: 'flow', level: 'max' });
  assert.equal(journal.bareMark(5, 'flow')?.id, mark.id);
  assert.equal(journal.bareMark(5, 'task'), null);
  journal.update(mark.id, { reaction: 'Улыбнулся' });
  assert.equal(journal.bareMark(5, 'flow'), null, 'слова есть — следующая запись будет новой');
  assert.equal(journal.forDay(5).length, 1);
  assert.equal(journal.forDay(5)[0].level, 'max');
  store.clearAll();
});

test('отметил задание без сети — ключ не пропадёт: день уйдёт серверу, как только он ответит', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../js/locks/data.js', import.meta.url), 'utf8');
  const refresh = src.slice(src.indexOf('export async function refresh'), src.indexOf('/** Открыть замок ключом'));
  assert.match(refresh, /reportIfMarked\(\)/);
  assert.match(src, /'online', \(\) => refresh\(\)/);
});
