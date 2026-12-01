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

test('«Карты рождения и языки любви»: стыковка — маршрут, стиль, страница гостя, строки в «Анкетах» первыми', () => {
  assert.match(src('js/main.js'), /router\.define\('about', aboutScreen\)/);
  assert.match(src('index.html'), /js\/share\/share\.css/);
  assert.match(src('share.html'), /js\/share\/public\.js/);
  assert.match(src('share.html'), /noindex/);
  assert.match(src('js/screens/goals/goals.js'), /before: \[about, aboutAnswers, anketa/);
  assert.match(src('js/screens/goals/goals.js'), /#\/about\?result/);
  // в «Карты рождения» — один раз: человек помнит, по какой ссылке пришёл
  assert.match(src('js/charts/people.js'), /shareId/);
});
