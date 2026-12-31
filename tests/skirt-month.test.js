// Месяц «Юбка и платье» (js/skirt-month/, 18.12.2026): месяцы 2, 5, 8…; дни вопросов; истории с источником; балл; синхронизация.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { clearAll } from '../js/core/store.js';
import { isSkirtMonth, dayOfMonth, weekOfMonth, isAskDay, storyIndex, MONTH_DAYS } from '../js/skirt-month/month.js';
import { wore, setWore, noteOf, setNote, KEY } from '../js/skirt-month/log.js';
import { data, SKIP } from './library-data.js';
import { TEXTS } from '../js/skirt-month/texts.js';
import { skirtNotice } from '../js/skirt-month/notice.js';
import { dayScore } from '../js/score/score.js';
import { COLLECTIONS } from '../js/sync/sync.js';
import * as side from '../js/side/side.js';

beforeEach(() => clearAll());

test('Юбки: месяц квеста 2-й, 5-й, 8-й — раз в три месяца', () => {
  assert.equal(MONTH_DAYS, 28);
  const months = [];
  for (let day = 1; day <= 28 * 9; day += 28) if (isSkirtMonth(day)) months.push(Math.ceil(day / 28));
  assert.deepEqual(months, [2, 5, 8]);
  assert.ok(isSkirtMonth(29) && isSkirtMonth(56) && !isSkirtMonth(28) && !isSkirtMonth(57));
  assert.equal(dayOfMonth(29), 1);
  assert.equal(weekOfMonth(56), 4);
});

test('Юбки: вопросы — в дни практики и выходные; по две истории в неделю, все восемь за месяц', () => {
  assert.ok(isAskDay({ kind: 'flow', dayInWeek: 4 }));
  assert.ok(isAskDay({ kind: 'task', dayInWeek: 6 }));
  assert.ok(isAskDay({ kind: 'call', dayInWeek: 7 }));
  assert.ok(!isAskDay({ kind: 'task', dayInWeek: 2 }));
  const seen = new Set();
  for (let day = 29; day <= 56; day++) seen.add(storyIndex(day));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('Юбки: истории настоящие — у каждой автор и источник; из блогов — ссылка и пометка «своими словами»', SKIP, async () => {
  const STORIES = Object.fromEntries(await Promise.all(['ru', 'ua', 'en'].map(async (l) => [l, (await data('sheets', l)).stories])));
  for (const lang of ['ru', 'ua', 'en']) {
    assert.equal(STORIES[lang].length, 8);
    for (const s of STORIES[lang]) {
      assert.ok(s.who && s.source && s.text.length > 80, `${lang}: ${s.who}`);
      if (/блог|Живой журнал|Блог|Живий журнал|Blog|LiveJournal/.test(s.source)) {
        assert.ok(s.link, `ссылка у ${s.who}`);
        assert.match(s.source, /своими словами|своїми словами|in our words/);
      }
    }
    assert.equal(TEXTS[lang].ask.length, 4);
    assert.equal(TEXTS[lang].quotes.length, 4);
  }
  assert.match(STORIES.ru[1].who, /Ирина Евсеева, Салехард/);
  assert.match(STORIES.ru[1].text, /Брюкам — категоричное “да”!/);
  assert.match(TEXTS.ru.quotes[1], /а через месяц понимаете, что надевать брюки не хочется/);
});

test('Юбки: отметка дня +1 балл, запись ответов, вид синхронизации skirtlog', () => {
  const d = '2026-12-18';
  assert.equal(dayScore(d, 30, []).parts.skirt, 0);
  setWore(d, true);
  setNote(d, '  легко и тепло  ');
  assert.ok(wore(d));
  assert.equal(noteOf(d), 'легко и тепло');
  assert.equal(dayScore(d, 30, []).parts.skirt, 1);
  setWore(d, false);
  assert.ok(!wore(d) && noteOf(d) === 'легко и тепло', 'ответ остаётся, когда снята отметка');
  assert.ok(COLLECTIONS.some((c) => c.key === KEY && c.kind === 'skirtlog' && c.type === 'map'));
});

test('Юбки: напоминание — только у женщины и только в месяц юбок', () => {
  side._use('woman');
  assert.match(skirtNotice({ day: 30, kind: 'task', dayInWeek: 2 }, 'ru'), /сегодня — в юбке или платье/);
  assert.match(skirtNotice({ day: 33, kind: 'flow', dayInWeek: 5 }, 'ru'), /как тебе в юбке/);
  assert.equal(skirtNotice({ day: 3, kind: 'task', dayInWeek: 3 }, 'ru'), '');
  side._use('man');
  assert.equal(skirtNotice({ day: 30, kind: 'task', dayInWeek: 2 }, 'ru'), '');
});
