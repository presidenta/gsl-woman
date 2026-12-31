// СБОРКА ДЛЯ ТЕЛЕФОНА: 280 модулей и 83 стиля → несколько файлов в dist/ (владелец 31.12.2026: первая загрузка на слабой
// связи — около 12 секунд). Запуск — внутри `npm run files`, после любой правки в js/ и styles/. Руками dist/ не правят.
// Нет esbuild — один раз `npm install`. Свежесть проверяет tests/files.test.js.
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'dist');
const unix = (p) => p.split(sep).join('/');

// Страницы гостей (анкеты по ссылке) — отдельно от приложения: общие куски дробили бы его первый экран на мелкие файлы
const PAGES = [{ boot: 'js/boot.js' }, { anketa: 'js/anketa/public.js' }, { share: 'js/share/public.js' }];
const STYLES = ['app', 'anketa-page', 'share-page']; // styles/<имя>.css — список @import по порядку

/** Отпечаток всех исходников: совпал с dist/source.txt — сборка свежая. */
export function sourceHash() {
  const hash = createHash('sha256');
  const walk = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((e) => {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(p);
    else if (/\.(js|css)$/.test(e.name)) hash.update(p).update(readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n'));
  });
  walk('js');
  walk('styles');
  return hash.digest('hex').slice(0, 16);
}

export async function build() {
  const esbuild = await import('esbuild').catch(() => { throw new Error('нет esbuild — один раз запусти `npm install`'); });
  rmSync(OUT, { recursive: true, force: true });
  const common = { bundle: true, minify: true, charset: 'utf8', outdir: OUT, legalComments: 'none', logLevel: 'warning' };
  const [js] = await Promise.all(PAGES.map((entryPoints) => esbuild.build({ ...common, absWorkingDir: ROOT, entryPoints, splitting: true,
    format: 'esm', target: ['es2022', 'safari16'], chunkNames: '[name]-[hash]', metafile: true })));
  await esbuild.build({ ...common, absWorkingDir: ROOT, entryPoints: Object.fromEntries(STYLES.map((n) => [n, `styles/${n}.css`])), target: ['safari16'],
    // Картинки и шрифты остаются на своих местах — меняется только путь к ним
    plugins: [{ name: 'assets', setup: (b) => b.onResolve({ filter: /.*/ }, (a) => (a.kind === 'url-token' && !/^(data:|#|https?:)/.test(a.path)
      ? { path: unix(relative(OUT, resolve(a.resolveDir, a.path))), external: true } : null)) }] });

  // Файлы первого экрана — браузеру сразу одним списком, а не по цепочке импортов (js/later/start.js)
  const outs = js.metafile.outputs;
  const main = Object.keys(outs).find((f) => outs[f].entryPoint === 'js/main.js');
  const seen = new Set();
  const walk = (f) => {
    if (seen.has(f) || !outs[f]) return;
    seen.add(f);
    outs[f].imports.filter((i) => i.kind === 'import-statement').forEach((i) => walk(i.path));
  };
  walk('dist/boot.js');
  walk(main);
  writeFileSync(join(OUT, 'start-list.js'), `/* Файлы первого экрана — пишет tools/build.mjs. */\nself.GSL_START = ${JSON.stringify([...seen])};\n`);
  writeFileSync(join(OUT, 'source.txt'), `${sourceHash()}\n`);
  return [...seen].map((f) => ({ file: f, bytes: outs[f].bytes }));
}
