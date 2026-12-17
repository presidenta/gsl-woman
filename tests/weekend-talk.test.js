// Четыре вопроса выходного (js/weekend-talk/, 29.11.2026): как мы · тема · мой шаг · дело.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weekendQuestions, textsOf } from '../js/weekend-talk/questions.js';

const talk = { title: 'Доверие', questions: ['A?', 'B?', 'C?'] };

test('Выходной: ровно четыре вопроса, дело — последним, у неё и у него своё', () => {
  const w = weekendQuestions({ week: 1, talk, side: 'woman', lang: 'ru' });
  const m = weekendQuestions({ week: 1, talk, side: 'man', lang: 'ru' });
  assert.equal(w.length, 4);
  assert.equal(w[3].label, 'Его дело');
  assert.equal(m[3].label, 'Её жизнь и её дела');
  assert.match(w[3].note, /искренне/);
  assert.match(w[3].or.text, /Чем ты дышишь/);
  assert.equal(w[3].or.label, 'Или так');
  assert.ok(m[3].or.author.includes('Валяева'));
  assert.equal(w[1].label, 'Тема недели: Доверие');
});

test('Выходной: «как мы» чередуется через неделю, вопрос темы меняется на следующем круге из 24 недель', () => {
  const q = (week) => weekendQuestions({ week, talk, side: 'woman', lang: 'ru' });
  assert.notEqual(q(1)[0].text, q(2)[0].text);
  assert.equal(q(1)[0].text, q(3)[0].text);
  assert.equal(q(1)[1].text, 'A?');
  assert.equal(q(25)[1].text, 'B?');
  assert.equal(q(49)[1].text, 'C?');
  assert.equal(q(73)[1].text, 'A?');
});

test('Выходной: без темы — три вопроса; тексты на трёх языках с одинаковым устройством', () => {
  assert.equal(weekendQuestions({ week: 3, talk: null, side: 'man', lang: 'ru' }).length, 3);
  for (const lang of ['ru', 'ua', 'en']) {
    const T = textsOf(lang);
    assert.ok(T.title && T.lead && T.how && T.theme && T.step && T.stepQ.text);
    assert.equal(T.howAlt.length, 2);
    for (const s of ['woman', 'man']) assert.ok(T.deed[s].label && T.deed[s].text && T.deed[s].note);
  }
});
