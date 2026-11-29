// Чтение вслух (js/listen/, 250): текст режется на куски по фразам, тексты на трёх языках, родная часть Android на месте.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pieces } from '../js/listen/listen.js';
import { ALL } from '../js/listen/texts.js';
import { langTag } from '../js/listen/engine.js';
import { isReading } from '../js/shortcut/bookmarks.js';

test('куски: по фразам, не длиннее 180 знаков, ни одно слово не теряется', () => {
  const text = 'Перша фраза. Друга фраза? Третя! ' + 'Дуже довге речення без крапки, яке йде і йде, '.repeat(12) + 'кінець.';
  const out = pieces(text);
  assert.ok(out.every((p) => p.length <= 180), out.map((p) => p.length).join(','));
  assert.equal(out.join(' ').replace(/\s+/g, ' '), text.replace(/\s+/g, ' ').trim());
  assert.deepEqual(pieces('Коротко.'), ['Коротко.']);
  // номер «3.1» — не конец фразы: голос не читает «три. один»
  assert.ok(pieces('3.1 Функціонал. '.repeat(1) + 'а'.repeat(175) + '.').some((p) => p.startsWith('3.1 Функціонал')));
  // короткие фрази склеиваются в один кусок — голос не делает паузу после каждого слова
  assert.equal(pieces('Так. Ні. Можливо.').length, 1);
});

test('язык голоса: ru-RU, uk-UA, en-US; незнакомый — украинский', () => {
  assert.equal(langTag('ru'), 'ru-RU');
  assert.equal(langTag('ua'), 'uk-UA');
  assert.equal(langTag('en'), 'en-US');
  assert.equal(langTag('xx'), 'uk-UA');
});

test('тексты: одинаковые ключи на трёх языках, без пустых', () => {
  const keys = Object.keys(ALL.ru).sort();
  for (const l of ['ua', 'en']) assert.deepEqual(Object.keys(ALL[l]).sort(), keys, l);
  for (const l of ['ru', 'ua', 'en']) for (const k of keys) assert.ok(ALL[l][k]?.trim(), `${l}.${k}`);
});

test('«Слушать» — во всех разделах для чтения (те же, где закладки), новый раздел получает её сам', () => {
  const src = readFileSync(new URL('../js/listen/listen.js', import.meta.url), 'utf8');
  assert.match(src, /if \(!isReading\(name\) \|\| !v\) return;/);
  assert.ok(!/const SCREENS/.test(src), 'своего списка разделов у «Слушать» нет');
  // «Скорая помощь для пары» (251) и любой будущий раздел — для чтения; дела дня и настройки — нет
  for (const r of ['sos', 'archive', 'help', 'goals', 'meet', 'redflag', 'новый-раздел']) assert.ok(isReading(r), r);
  for (const r of ['today', 'settings', 'journal', 'us']) assert.ok(!isReading(r), r);
});

test('Android: в плагине есть speak и stopSpeaking, в манифесте — доступ к синтезу речи', () => {
  const java = readFileSync(new URL('../android-app/plugin/android/src/main/java/space/coreviaflow/gslwoman/plugin/GslNativePlugin.java', import.meta.url), 'utf8');
  assert.match(java, /public void speak\(PluginCall call\)/);
  assert.match(java, /public void stopSpeaking\(PluginCall call\)/);
  assert.match(java, /"ttsProgress"/);
  const manifest = readFileSync(new URL('../android-app/plugin/android/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  assert.match(manifest, /android\.intent\.action\.TTS_SERVICE/);
});
