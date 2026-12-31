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
  assert.match(src, /if \(!isReading\(name\)\) \{/, 'не для чтения — только отмеченные куски');
  assert.match(src, /\[data-listen\]/, 'кусок для чтения на экране «не для чтения» (вкладка «Анкеты» в «Мы», 04.12.2026)');
  assert.match(src, /gsl:content/, 'дописанный позже текст (Human Design) получает кнопки');
  const tg = readFileSync(new URL('../js/together/view.js', import.meta.url), 'utf8');
  assert.match(tg, /'data-listen'/, 'вкладка «Анкеты» пары — кусок для чтения');
  const hd = readFileSync(new URL('../js/charts/hd/view.js', import.meta.url), 'utf8');
  assert.equal((hd.match(/drawInto\(body, \(A\)/g) || []).length, 2, 'обе карты Human Design рисует одна функция');
  assert.match(hd, /run\(\); contentReady\(\);/, 'она сообщает, что карта дорисована');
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

// 04.12.2026 (владелец: «„Слушать“ не работает — сделай, чтобы везде воспроизводилось, и телефон, и компьютер»)
import { speakTag, browserEngine, nativeEngine } from '../js/listen/engine.js';

/** Голос браузера-заглушка: голоса, что звучит, кто что сказал. */
function fakeSynth(langs) {
  const log = [];
  const synth = {
    speaking: false, pending: false,
    getVoices: () => langs.map((lang) => ({ lang, localService: true })),
    cancel: () => { log.push('cancel'); synth.speaking = false; },
    speak: (u) => { log.push(`speak ${u.lang} ${u.text}`); synth.speaking = true; },
  };
  globalThis.speechSynthesis = synth;
  globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  return { synth, log };
}

test('украинского голоса нет — читаем русским и говорим об этом; есть — своим', () => {
  fakeSynth(['ru-RU', 'en-US']);
  assert.deepEqual(speakTag('uk-UA'), { tag: 'ru-RU', fallback: true });
  assert.deepEqual(speakTag('ru-RU'), { tag: 'ru-RU', fallback: false });
  fakeSynth(['uk-UA', 'ru-RU']);
  assert.deepEqual(speakTag('uk-UA'), { tag: 'uk-UA', fallback: false });
  const { log } = fakeSynth(['ru-RU']);
  let told = false;
  browserEngine().play(['Привіт'], 0, { lang: 'uk-UA', rate: 1, onIndex() {}, onEnd() {}, onError() {}, onFallback: () => { told = true; } });
  assert.ok(told, 'подсказка о запасном голосе');
  assert.deepEqual(log, ['speak ru-RU Привіт']);
});

test('голос браузера: было тихо — первая фраза сразу, без cancel (iPhone, Chrome на Android); звучало — cancel и фраза чуть позже', async () => {
  const { synth, log } = fakeSynth(['ru-RU']);
  const e = browserEngine();
  const opts = { lang: 'ru-RU', rate: 1, onIndex() {}, onEnd() {}, onError() {} };
  e.play(['Один'], 0, opts);
  assert.deepEqual(log, ['speak ru-RU Один'], 'сразу, в самом нажатии');
  synth.speaking = true;
  e.play(['Два'], 0, opts);
  assert.deepEqual(log.slice(1), ['cancel'], 'новая фраза — не в тот же миг');
  await new Promise((r) => setTimeout(r, 120));
  assert.deepEqual(log.slice(1), ['cancel', 'speak ru-RU Два']);
});

test('приложение для Android: голоса языка нет — повтор запасным языком, а не тишина', async () => {
  const calls = [];
  const plugin = {
    addListener: async () => ({ remove() {} }),
    speak: async ({ lang }) => { calls.push(lang); if (lang === 'uk-UA') throw new Error('no-voice'); },
    stopSpeaking: async () => {},
  };
  let told = false;
  let failed = null;
  await nativeEngine(plugin).play(['Привіт'], 0, { lang: 'uk-UA', rate: 1, onIndex() {}, onEnd() {}, onError: (c) => { failed = c; }, onFallback: () => { told = true; } });
  assert.deepEqual(calls, ['uk-UA', 'ru-RU']);
  assert.ok(told && !failed);
});
