// Напоминания с сервера (js/reminders/server.js): расписание на неделю, красная метка, пределы сервера.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serverItems } from '../js/reminders/server.js';
import { noticeTitle, MARK } from '../js/reminders/plan.js';
import { setLang } from '../js/core/i18n.js';
import fixture from './fixtures/program.js';
import { _use } from '../js/program/source.js';

_use(fixture);
setLang('ru');

const settings = {
  onboarded: true,
  lang: 'ru',
  name: 'Анна',
  startDate: '2026-11-11',
  times: { morning: '08:00', noon: '13:00', evening: '20:00' },
  showTaskInNotice: false,
};
const now = new Date(2026, 10, 12, 7, 0);

test('неделя вперёд: три напоминания в день, у каждого красная метка в заголовке', () => {
  const all = serverItems({ settings, entries: [] }, now);
  const items = all.filter((it) => !/:(return|access):/.test(it.key));
  assert.equal(items.length, 21);
  for (const it of items) {
    assert.deepEqual(Object.keys(it).sort(), ['at', 'body', 'key', 'target', 'title']);
    assert.ok(it.title.startsWith(`${MARK} `), it.title);
    assert.ok(it.title.length <= 120 && it.body.length <= 400);
    assert.ok(it.key.startsWith('gsl-woman:') && new Date(it.at) > now);
    assert.equal(it.target, '#/today');
  }
  assert.equal(items[0].title, `${MARK} Доброе утро, Анна`);
});

test('без настроек (доступ закрыт) — пустое расписание: сервер снимет прежнее', () => {
  assert.deepEqual(serverItems({ settings: null, entries: [] }, now), []);
});

test('редкие: на 8-й и 14-й день тишины — мягко позвать; за 3, 2 и 1 день до конца доступа — предупредить', async () => {
  const { careItems } = await import('../js/reminders/care.js');
  const free = careItems(settings, now, null);
  assert.deepEqual(free.map((it) => [it.key, new Date(it.at).getDate(), it.title]), [
    ['gsl-woman:return:8', 20, 'Анна, мы тебя ждём'], ['gsl-woman:return:14', 26, 'Анна, мы тебя ждём']]);
  assert.ok(serverItems({ settings, entries: [] }, now).filter((it) => it.key.includes('return')).every((it) => !it.title.startsWith(MARK)));
  // Срок — 24 ноября, 00:00: последний открытый день — 23-е, предупреждения — 21, 22 и 23-го утром; после срока не зовём
  const paid = careItems(settings, now, new Date(2026, 10, 24).getTime());
  assert.deepEqual(paid.map((it) => [it.key, new Date(it.at).getDate()]), [['gsl-woman:return:8', 20], ['gsl-woman:access:3', 21], ['gsl-woman:access:2', 22], ['gsl-woman:access:1', 23]]);
  assert.deepEqual(paid.slice(1).map((it) => it.title), ['Доступ к квесту открыт ещё 3 дня', 'Доступ к квесту открыт ещё 2 дня', 'Доступ к квесту открыт ещё 1 день']);
  assert.match(paid[1].body, /23 ноября/);
  assert.deepEqual(careItems(settings, now, new Date(2026, 10, 14).getTime()).map((it) => it.key), ['gsl-woman:access:2', 'gsl-woman:access:1'], 'открыл, когда осталось два дня, — только то, что впереди');
  assert.deepEqual(careItems({ ...settings, startDate: null }, now, null), []);
});

test('метка ставится один раз', () => {
  assert.equal(noticeTitle(noticeTitle('Вечер')), `${MARK} Вечер`);
});
