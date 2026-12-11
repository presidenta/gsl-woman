import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS, st } from '../js/share/texts.js';
import { linkUrl, GROUPS } from '../js/share/data.js';
import { ROLES } from '../js/charts/people.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('«Карты рождения и языки любви»: надписи — одни ключи на ru / ua / en, без пустых', () => {
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
  for (const pack of Object.values(PACKS)) for (const [k, v] of Object.entries(pack)) assert.ok(v && (typeof v !== 'string' || v.trim()), k);
  assert.equal(st('answersTitle'), 'Карты рождения и языки любви — ответы');
  assert.match(st('joinedNote', { gender: 'male' }), /Попросил у администратора/);
});

test('«Карты рождения и языки любви»: ссылка — страница share.html сайта GSL; разделы — как у людей карт', () => {
  assert.equal(linkUrl('abcdefghijklmnop1234'), 'https://presidenta.github.io/gsl-woman/share.html#abcdefghijklmnop1234');
  assert.deepEqual(GROUPS, ROLES);
});

test('«Карты рождения и языки любви»: стыковка — маршрут, стиль, страница гостя, строки в «Анкетах» (место — очередь анкет)', () => {
  assert.match(src('js/main.js'), /router\.define\('about', aboutScreen\)/);
  assert.match(src('index.html'), /js\/share\/share\.css/);
  assert.match(src('share.html'), /js\/share\/public\.js/);
  assert.match(src('share.html'), /noindex/);
  assert.match(src('js/screens/goals/goals.js'), /const about = \[link\('#\/about', [^\n]*link\('#\/about\?result'/); // анкета и её ответы — вместе
  assert.match(src('js/screens/goals/goals.js'), /#\/about\?result/);
  // в «Карты рождения» — один раз: человек помнит, по какой ссылке пришёл
  assert.match(src('js/charts/people.js'), /shareId/);
});

test('«Карты рождения и языки любви»: анкета и ответы — два разных экрана, а не одно и то же в двух плашках (06.12.2026)', () => {
  const screen = src('js/share/screen.js');
  assert.match(screen, /const isResult = \(\) => location\.hash\.includes\('\?result'\)/);
  // в режиме ответов — только ответы, без отправки и «Моей анкеты»
  assert.match(screen, /if \(isResult\(\)\) \{\s*add\(view, h\('h1'[^;]*answersCard\(ctx\)\);\s*return;/);
  assert.match(screen, /mineCard\(ctx\)/);
  for (const pack of Object.values(PACKS)) for (const k of ['myTitle', 'myLead', 'myQuiz', 'toAnswers']) assert.ok(pack[k], k);
});
