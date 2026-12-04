// СПИСОК ФАЙЛОВ ДЛЯ РАБОТНИКА: обходит приложение и пишет files.js — что класть в кэш, чтобы всё
// открывалось без интернета. Запуск: `npm run files` после добавления или удаления любого файла.
// Руками files.js не правят: забытый файл не открылся бы без сети, и заметили бы это только на телефоне.
// Тест tests/files.test.js падает, если список разошёлся с папкой.

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// Что в кэш не идёт: служебное, проверки, исходники значков и сам работник
// android-app — оболочка приложения для Android, сайту в кэше она не нужна
const SKIP_DIRS = new Set(['.git', '.github', 'node_modules', 'tests', 'tools', 'android-app']);
// .git бывает и файлом — в рабочей копии git worktree (сборка 70 положила './.git' в кэш)
const SKIP_FILES = new Set(['.git', 'sw.js', 'package.json', 'package-lock.json', '.gitattributes', '.gitignore', '.nojekyll']);
const SKIP_EXT = ['.md', '.svg'];

function walk(dir, out) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(full, out);
      continue;
    }
    if (SKIP_FILES.has(name) || SKIP_EXT.some((ext) => name.endsWith(ext))) continue;
    out.push('./' + relative(ROOT, full).split(sep).join('/'));
  }
  return out;
}

export function listFiles() {
  return ['./', ...walk(ROOT, [])];
}

/* Отпечаток содержимого файла (владелец 04.12.2026: «обновление зависло — исправь, чтобы работало хорошо»): по нему
   работник (sw.js) при обновлении переносит неизменённые файлы из прежней копии на устройстве и качает только новые и
   изменённые — вместо всех 650 файлов (10 МБ) каждый раз. './' — это index.html. */
export function hashOf(file) {
  if (file === './files.js') return ''; // сам список: его отпечаток меняется, когда он записан, — качается всегда
  const path = file === './' ? 'index.html' : file.slice(2);
  return createHash('sha1').update(readFileSync(join(ROOT, path))).digest('hex').slice(0, 16);
}

export function render(files = listFiles()) {
  return [
    '/* СПИСОК ФАЙЛОВ ДЛЯ КЭША РАБОТНИКА. Пишется командой `npm run files` (tools/files.mjs) — руками не править. */',
    'self.GSL_FILES = [',
    ...files.map((f) => `  '${f}',`),
    '];',
    '// Отпечаток содержимого каждого файла: при обновлении качается только изменённое (sw.js)',
    'self.GSL_HASHES = {',
    ...files.map((f) => `  '${f}': '${hashOf(f)}',`),
    '};',
    '',
  ].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(ROOT, 'files.js'), render());
  console.log(`files.js: ${listFiles().length} файлов`);
}
