// Сборник комплиментов владельца (22.12.2026): из задания «Алфавит у зеркала» ссылка «Ещё слова на «й»» ведёт прямо
// в папку «Слова на «й» — ему» в «Комплиментах» (#/goals?open=compliments&folder=compl-words).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { place } from '../js/shortcut/bookmarks.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('папка с id получает адрес и раскрывается по ссылке', () => {
  const help = src('js/screens/help/help.js');
  assert.match(help, /export function openFolder\(id\)/);
  assert.match(help, /node\.dataset\.folder = g\.id/);
  assert.match(help, /if \(wantFolder === g\.id\) \{\s+node\.open = true;\s+setTimeout/);
  assert.match(help, /document\.querySelector\(`\[data-folder=/);
  const goals = src('js/screens/goals/goals.js');
  assert.match(goals, /import \{ itemPlate, openPlate, openFolder \} from '\.\.\/help\/help\.js';/);
  assert.match(goals, /if \(q\.get\('folder'\)\) openFolder\(q\.get\('folder'\)\);/);
});

test('фраза задания показывает ссылку, если сервер её прислал', () => {
  const today = src('js/screens/today/today.js');
  assert.match(today, /s\.link \? h\('a', \{ class: 'say__link', href: s\.link\.href \}, s\.link\.text\) : null/);
  assert.match(src('js/screens/today/today.css'), /\.say__link \{/);
});

test('закладка не запоминает «открой папку»', () => {
  assert.equal(place('#/goals?open=compliments&folder=compl-words'), '#/goals');
  assert.equal(place('#/goals?tab=pair&folder=compl-words'), '#/goals?tab=pair');
});
