// Список файлов работника совпадает с папкой: иначе что-то не откроется без интернета.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render, listFiles } from '../tools/files.mjs';
import { sourceHash } from '../tools/build.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

test('сборка dist/ свежая — после правки в js/ или styles/ запусти `npm run files`', () => {
  assert.equal(readFileSync(ROOT + 'dist/source.txt', 'utf8').trim(), sourceHash());
});

test('files.js свежий — после добавления файла запусти `npm run files`', () => {
  assert.equal(readFileSync(ROOT + 'files.js', 'utf8'), render());
});

test('всё, что подключает index.html, есть в кэше', () => {
  const html = readFileSync(ROOT + 'index.html', 'utf8');
  const files = new Set(listFiles());
  const refs = [...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map((m) => './' + m[1]);
  assert.ok(refs.length > 10);
  for (const ref of refs) {
    assert.ok(existsSync(ROOT + ref.slice(2)), `нет файла ${ref}`);
    assert.ok(files.has(ref), `${ref} не попадёт в кэш`);
  }
});

test('модули ссылаются только на существующие файлы', () => {
  const js = readdirSync(ROOT + 'js', { recursive: true }).map((f) => `./js/${String(f).replace(/\\/g, '/')}`).filter((f) => f.endsWith('.js'));
  assert.ok(js.length > 300);
  for (const f of js) {
    const src = readFileSync(ROOT + f.slice(2), 'utf8');
    for (const m of src.matchAll(/^import .* from '(\.[^']+)';$/gm)) {
      const target = new URL(m[1], 'file:///' + ROOT.replace(/\\/g, '/') + f.slice(2));
      assert.ok(existsSync(fileURLToPath(target)), `${f}: нет ${m[1]}`);
    }
  }
});

test('обновление: у каждого файла отпечаток; работник качает только изменённое, с пределом ожидания (04.12.2026)', () => {
  const src = readFileSync(ROOT + 'files.js', 'utf8');
  const box = {};
  new Function('self', src)(box);
  assert.equal(Object.keys(box.GSL_HASHES).length, box.GSL_FILES.length);
  for (const f of box.GSL_FILES) assert.ok(f === './files.js' || /^[0-9a-f]{16}$/.test(box.GSL_HASHES[f]), f);
  const sw = readFileSync(ROOT + 'sw.js', 'utf8');
  assert.match(sw, /prev\.hashes\[url\] === hash/, 'неизменённое — из прежней копии');
  assert.match(sw, /AbortController/, 'предел ожидания у загрузки');
  assert.match(sw, /LANES/, 'не все файлы разом');
});
