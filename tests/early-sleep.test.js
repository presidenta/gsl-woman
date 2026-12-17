// «Ранний сон» (js/early-sleep/, 18.12.2026): отметки, планки по полчаса, неделя подряд, балл, синхронизация, тексты.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { clearAll } from '../js/core/store.js';
import { PLANKS, AIM, STEADY_DAYS, isDone, setDone, streak, earlier, KEY } from '../js/early-sleep/log.js';
import { steadyDays } from '../js/early-sleep/card.js';
import { TEXTS, sourceOf } from '../js/early-sleep/texts.js';
import { dayScore } from '../js/score/score.js';
import { COLLECTIONS } from '../js/sync/sync.js';
import * as settings from '../js/settings/settings.js';
import { addDays } from '../js/core/dates.js';

beforeEach(() => clearAll());

test('Ранний сон: планки от 01:00 до 21:00 по полчаса, цель — 21:00', () => {
  assert.equal(AIM, '21:00');
  assert.equal(PLANKS.length, 9);
  assert.equal(earlier('01:00'), '00:30');
  assert.equal(earlier('00:00'), '23:30');
  assert.equal(earlier('21:30'), '21:00');
  assert.equal(earlier('21:00'), null);
  assert.equal(STEADY_DAYS, 7);
});

test('Ранний сон: отметка по дню, серия подряд, неделя считается только с выбора планки', () => {
  const d = '2026-12-18';
  for (let i = 0; i < 8; i++) setDone(addDays(d, -i), true);
  assert.ok(isDone(d));
  assert.equal(streak(d), 8);
  setDone(addDays(d, -3), false);
  assert.equal(streak(d), 3);
  for (let i = 0; i < 8; i++) setDone(addDays(d, -i), true);
  assert.equal(steadyDays(d, addDays(d, -2)), 3, 'планку сдвинули позавчера — неделя ещё не набралась');
  assert.equal(steadyDays(d, addDays(d, -10)), 8);
});

test('Ранний сон: +1 балл дня, вид синхронизации sleeplog, планка в настройках', () => {
  const d = '2026-12-18';
  assert.equal(dayScore(d, 1, []).parts.sleep, 0);
  setDone(d, true);
  assert.equal(dayScore(d, 1, []).parts.sleep, 1);
  assert.ok(COLLECTIONS.some((c) => c.key === KEY && c.kind === 'sleeplog' && c.type === 'map'));
  assert.equal(settings.get().sleepAt, null);
  settings.update({ sleepAt: '23:30', sleepSince: d });
  assert.equal(settings.get().sleepAt, '23:30');
  settings.update({ sleepAt: 'поздно' });
  assert.equal(settings.get().sleepAt, null, 'неверное время отбрасывается');
});

test('Ранний сон: тексты на трёх языках, цитаты Валяевой дословно, род читателя', () => {
  for (const lang of ['ru', 'ua', 'en']) {
    const T = TEXTS[lang];
    for (const k of ['crisis', 'steady', 'calm', 'shift', 'aim']) assert.ok(T.quotes[k].length > 20, `${lang}.${k}`);
    assert.ok(T.mark.woman && T.mark.man && T.step.includes('{time}') && T.stepBtn.includes('{time}'));
  }
  assert.equal(TEXTS.ru.mark.woman, 'Я легла вовремя');
  assert.equal(TEXTS.ru.mark.man, 'Я лёг вовремя');
  assert.match(TEXTS.ru.quotes.shift, /^«Сдвигайте отбой и подъем на полчаса\. И добивайтесь устойчивого результата\./);
  assert.match(TEXTS.ru.quotes.crisis, /Других секретов нет/);
  assert.match(sourceOf('ru', 'crisis'), /Женщина, которая приручила кризис/);
  assert.match(sourceOf('ru', 'shift'), /Предназначение быть женщиной/);
});
