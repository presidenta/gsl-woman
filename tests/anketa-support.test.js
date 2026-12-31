import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { supportText } from '../js/anketa/texts.js';

/* Поддержка в итоге (29.12.2026): под «нет» стояло «готов(а) дать то, что ты хочешь». */
test('строка поддержки говорит то, что человек ответил', () => {
  globalThis.document = { documentElement: { lang: 'ru' } };
  const row = (dir, kind, ready) => supportText({ dir, kind, ready }, 'Анна $&');
  assert.equal(row('toMe', 'together', '+'), 'ты хочешь, Анна $& отвечает «да»');
  assert.equal(row('toMe', 'talk', '-'), 'ты хочешь, Анна $& отвечает «нет»');
  assert.equal(row('toThem', 'talk', '?'), 'Анна $& хочет, ты отвечаешь «обсудить»');
  assert.equal(row('toThem', 'talk'), 'Анна $& хочет, ты отвечаешь «обсудить»', 'прежний сервер ready не присылает');
});

/* «Честный тест», 6.2: у обещаний пустой заголовок, и на месте заголовка печаталось слово «null» (29.12.2026). */
test('пустой заголовок обещаний не печатается словом «null»', () => {
  const form = readFileSync(new URL('../js/anketa/form.js', import.meta.url), 'utf8');
  assert.match(form, /\n\s+add\(follow,/);
  assert.doesNotMatch(form, /follow\.append\(/);
});
