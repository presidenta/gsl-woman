// Практики «Женщина⁺» / «Мужчина⁺» (js/practices/, 18.12.2026): по частям, цитаты с источником, отметки, счётчики, ответы.
import { test as base, beforeEach } from 'node:test';
import { HAVE, fillLibrary } from './library-data.js';
import assert from 'node:assert/strict';
import { clearAll } from '../js/core/store.js';
import { practicesOf, uiOf, BASE } from '../js/practices/content.js';
import * as log from '../js/practices/log.js';
import { COLLECTIONS } from '../js/sync/sync.js';
import { dayScore } from '../js/score/score.js';

const test = HAVE ? base : base.skip; // тексты — в закрытом репозитории (library-data.js)
await fillLibrary();

beforeEach(() => clearAll());

test('Практики: у неё — семь, у него — три; у каждой на трёх языках название, как делать, цитата и источник', () => {
  for (const lang of ['ru', 'ua', 'en']) {
    assert.deepEqual(practicesOf('woman', lang).map((p) => p.id), ['bows', 'girl5', 'thanks', 'pages', 'hairoil', 'candles', 'childhood']);
    assert.deepEqual(practicesOf('man', lang).map((p) => p.id), ['son', 'twomen', 'daughter']);
    for (const p of [...practicesOf('woman', lang), ...practicesOf('man', lang)]) {
      assert.ok(p.title && p.short && p.how && p.quote && p.source, `${lang}.${p.id}`);
      if (p.need) for (const m of p.need) assert.ok(p.marks[m], `${lang}.${p.id}: подпись отметки ${m}`);
      if (p.type === 'count') assert.ok(Object.keys(p.counters).length);
      if (p.type === 'questions') assert.ok(p.questions.length);
    }
    assert.ok(uiOf(lang).start && uiOf(lang).stop);
  }
  const ru = Object.fromEntries(practicesOf('woman', 'ru').map((p) => [p.id, p]));
  assert.match(ru.bows.quote, /перед фотографиями ваших мам — то есть вашей матери и свекрови/);
  assert.match(ru.bows.quote, /И так в течение минимум 40 дней/);
  assert.equal(ru.girl5.questions.length, 15);
  assert.equal(ru.girl5.questions[14], 'Какая она?');
  assert.match(practicesOf('man', 'ru')[1].quote, /Теперь у нас в семье двое мужчин/);
  assert.ok(!BASE.some((p) => /question|husband/i.test(p.id) && p.id !== 'childhood'), '«вопросов мужу» отдельно нет');
});

test('Практики: поклоны — 40 дней, отметки утром и вечером, полный день — когда обе', () => {
  const d = '2026-12-18';
  log.start('bows', d);
  assert.equal(log.dayNo('bows', '2026-12-27'), 10);
  log.toggleMark('bows', d, 'morning');
  assert.equal(log.fullDays('bows', ['morning', 'evening']), 0);
  log.toggleMark('bows', d, 'evening');
  assert.equal(log.fullDays('bows', ['morning', 'evening']), 1);
  log.toggleMark('bows', d, 'evening');
  assert.deepEqual(log.marksOf('bows', d), ['morning']);
  assert.equal(dayScore(d, 3, []).total, 0, 'практики баллов дня не дают — это не квест');
});

test('Практики: счётчики — раз в день, повторное нажатие снимает; ответы; «Убрать» стирает', () => {
  log.start('daughter', '2026-12-01');
  log.addCount('daughter', 'flowers', '2026-12-10');
  log.addCount('daughter', 'flowers', '2026-12-18');
  assert.equal(log.countOf('daughter', 'flowers'), 2);
  assert.equal(log.lastOf('daughter', 'flowers'), '2026-12-18');
  log.undoCount('daughter', 'flowers');
  assert.equal(log.countOf('daughter', 'flowers'), 1);
  log.start('girl5', '2026-12-18');
  log.setAnswer('girl5', 0, '  косички и красное платье  ');
  assert.equal(log.answerOf('girl5', 0), 'косички и красное платье');
  log.stop('girl5');
  assert.ok(!log.isStarted('girl5'));
  assert.equal(log.answerOf('girl5', 0), '');
  assert.ok(COLLECTIONS.some((c) => c.key === log.KEY && c.kind === 'practices' && c.type === 'map'));
});
