// По умолчанию всё закрыто (376, владелец 23.12.2026: «все плашки закрыты всегда; человек сам себе открывает то, что
// ему нужно, — мужчина, женщина, роли нет»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('карточки «Сегодня»: раскрытое помнится только до нового запуска, старая запись на телефоне стирается', () => {
  const src = read('js/ui/fold.js');
  assert.match(src, /const opened = new Set\(\);/);
  assert.match(src, /export const isOpen = \(id\) => opened\.has\(id\);/);
  assert.doesNotMatch(src, /write\(KEY/, 'раскрытое больше не пишется на телефон');
  assert.match(src, /remove\(OLD_KEY\)/);
});

test('разделы и анкеты: ни один не раскрыт заранее', () => {
  for (const [file, line] of [
    ['js/screens/intim/intim.js', 'const opened = new Set();'],
    ['js/anketa/public.js', 'const open = new Set();'],
    ['js/circles/wishes-view.js', 'const open = new Set();'],
    ['js/honest-test/honest.js', 'const open = new Set();'],
    ['js/share/public.js', 'const open = new Set();'],
    ['js/share/screen.js', 'const openMine = new Set();'],
  ]) assert.ok(read(file).includes(line), file);
  const help = read('js/screens/help/help.js');
  assert.match(help, /folder\(g, \{ open: false,/, 'папки «Помощи» и «Комплиментов» закрыты');
  assert.doesNotMatch(help, /openFolders ===/);
});