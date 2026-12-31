// «Вдохновение дня» (js/inspire/, владелец 23.12.2026): несколько дней в неделю, строкой в утреннем напоминании,
// на «Сегодня» — красная карточка, пока не прочитана.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPlan } from '../js/reminders/plan.js';
import { dayPlan } from '../js/program/index.js';
import { setLang } from '../js/core/i18n.js';
import fixture from './fixtures/program.js';
import { _use } from '../js/program/source.js';
import { forProfile, ofDay, isSeen, markSeen, noticeLine } from '../js/inspire/inspire.js';
import { INS } from '../js/inspire/texts.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

// Учебная программа с вдохновением в дни 1 и 3 первой недели
const program = structuredClone(fixture);
program.langs.ru.weeks[0].inspire = [
  { day: 1, text: ['Всё, что мы предлагаем, — игра.', 'В ней два главных героя.'] },
  { day: 3, text: 'Только для пары.', only: 'pair' },
];
_use(program);

const base = {
  onboarded: true, lang: 'ru', name: 'Анна', startDate: '2026-11-11',
  times: { morning: '08:00', noon: '13:00', evening: '20:00' }, showTaskInNotice: false,
};

test('вдохновение — только в свой день, абзацами; only — кому видно', () => {
  setLang('ru');
  assert.deepEqual(dayPlan(1, 'ru').inspire, { text: ['Всё, что мы предлагаем, — игра.', 'В ней два главных героя.'] });
  assert.equal(dayPlan(2, 'ru').inspire, null, 'день без вдохновения');
  const list = program.langs.ru.weeks[0].inspire;
  assert.equal(forProfile(list, 'single').length, 1, 'одной — без «только для пары»');
  assert.equal(forProfile(list, 'married').length, 2);
  assert.deepEqual(ofDay(forProfile(list, 'married'), 3), { text: ['Только для пары.'] });
});

test('утро: вдохновение — строкой в первом напоминании, обед и вечер без него; других уведомлений нет', () => {
  setLang('ru');
  const day1 = buildPlan({ settings: base, entries: [], now: new Date(2026, 10, 11, 6, 0), days: 1 });
  assert.equal(day1.length, 3, 'по-прежнему три сообщения в день');
  assert.match(day1[0].body, /✨ Вдохновение дня: Всё, что мы предлагаем, — игра\. В ней два главных героя\./);
  assert.ok(!day1[1].body.includes('Вдохновение') && !day1[2].body.includes('Вдохновение'));
  const day2 = buildPlan({ settings: base, entries: [], now: new Date(2026, 10, 12, 6, 0), days: 1 });
  assert.ok(!day2[0].body.includes('Вдохновение'), 'в день без вдохновения утро прежнее');
  assert.equal(noticeLine(null), '');
});

test('прочитано: после открытия кнопка перестаёт быть красной; надписи на трёх языках', () => {
  assert.equal(isSeen(101), false);
  markSeen(101);
  markSeen(101);
  assert.equal(isSeen(101), true);
  const keys = Object.keys(INS.ru).sort();
  for (const lang of ['ua', 'en']) assert.deepEqual(Object.keys(INS[lang]).sort(), keys, lang);
  assert.equal(INS.ru.title, 'Вдохновение дня');
  assert.equal(INS.ua.title, 'Натхнення дня');
});

test('стыковка: карточка под шапкой «Сегодня», красная до прочтения, «Слушать»; стили подключены', () => {
  const card = read('js/inspire/card.js');
  assert.match(card, /is-fresh/);
  assert.match(card, /'data-listen': ''/);
  assert.match(card, /onToggle: \(open\) => \{ if \(open\) markSeen\(plan\.day\); \}/);
  assert.match(read('js/screens/today/today.js'), /inspireCard\(ctx, plan\)/);
  assert.match(read('js/reminders/plan.js'), /if \(plan\.inspire\) body \+=/);
  assert.match(read('styles/app.css'), /js\/inspire\/inspire\.css/);
});
