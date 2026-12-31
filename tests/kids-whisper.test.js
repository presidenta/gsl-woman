import { test as base } from 'node:test';
import { data, HAVE, fillLibrary } from './library-data.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS, whisperText } from '../js/kids-whisper/texts.js';
import { KIND, whispers7, pauses4, toggleWhisper, togglePause } from '../js/kids-whisper/view.js';

const test = HAVE ? base : base.skip; // тексты — в закрытом репозитории (library-data.js)
await fillLibrary();
const AUTHOR_PACKS = Object.fromEntries(await Promise.all(['ru', 'ua', 'en'].map(async (l) => [l, (await data('sheets', l))?.whisper])));

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

/** Подставная семья: записи вида kw в памяти, как circles/familyApi. */
function fakeApi(me = 'm1') {
  const store = new Map();
  return { me, items: () => [...store.values()], put: (k, id, data) => store.set(id, { id, kind: k, data }), drop: (k, id) => store.delete(id) };
}

test('шёпот: 13 фраз из книги на трёх языках, у каждой — для дочки и когда помогает; примеры похвалы из книги', () => {
  for (const l of ['ru', 'ua', 'en']) {
    const A = AUTHOR_PACKS[l];
    assert.equal(A.phrases.length, 13, l);
    for (const p of A.phrases) assert.ok(p.text && p.girl && p.when, `${l}: ${p.text}`);
    assert.equal(A.girl.length, 5, l);
    assert.equal(A.boy.length, 6, l);
    assert.ok(A.pauseQuote && A.boyQuote && A.girlQuote, l);
  }
  assert.equal(AUTHOR_PACKS.ru.phrases[0].text, 'Я твоя мама, а ты мой сын.');
  assert.equal(AUTHOR_PACKS.ru.phrases[0].girl, 'Я твоя мама, а ты моя дочка.');
  assert.ok(AUTHOR_PACKS.ru.boy.includes('«Пятерка в четверти по математике — это круто!»'));
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
  assert.equal(whisperText('ru', 'man').whisperMark, 'Прошептал сегодня');
});

test('наш текст — без «не»; пояснения к фразам — тоже', () => {
  const neg = { ru: /(^|[^а-яё])(не|нет|ни|без)(?=[^а-яё]|$)/i, ua: /(^|[^а-яіїєґ'’])(не|ні|немає|без)(?=[^а-яіїєґ'’]|$)/i, en: /\b(not|no|never|without|don[’']t)\b/i };
  for (const l of ['ru', 'ua', 'en']) {
    const ours = JSON.stringify(PACKS[l]).replace(/"whisperQuote":"[^"]*"/, ''); // цитата автора — дословно
    assert.ok(!neg[l].test(ours), `${l}: наш текст`);
    for (const p of AUTHOR_PACKS[l].phrases) assert.ok(!neg[l].test(p.when), `${l}: ${p.when}`);
  }
});

test('отметки: шёпот — по вечерам у каждого родителя свой, день «Отложите дела» — раз в неделю', () => {
  const api = fakeApi('mom');
  const day = new Date(2026, 11, 11);
  toggleWhisper(api, 'k1', day);
  toggleWhisper(api, 'k1', new Date(2026, 11, 10));
  assert.equal(whispers7(api.items(), 'k1', 'mom', day), 2);
  assert.equal(whispers7(api.items(), 'k1', 'dad', day), 0);
  toggleWhisper(api, 'k1', day); // ещё раз — снять
  assert.equal(whispers7(api.items(), 'k1', 'mom', day), 1);
  togglePause(api, 'k1', day);
  assert.equal(pauses4(api.items(), 'k1', 'mom', day), 1);
  assert.equal(KIND, 'kw');
});

test('стыковка: кабинет родителя, стиль', () => {
  assert.match(src('js/kids/parent-view.js'), /kidWhisper\(ctx, api, kid\)/);
  assert.match(src('styles/app.css'), /js\/kids-whisper\/whisper\.css/);
});
