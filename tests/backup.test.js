// Копия на почту (js/backup/): возврат из файла дополняет телефон и ничего не стирает; чужой файл — отказ;
// черновик новой цели отдаёт свой номер цели (сборка 68).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, write } from '../js/core/store.js';
import * as goals from '../js/goals/goals.js';
import { draft, setDraft, resetDraft, draftPhotoIds } from '../js/goals/draft.js';
import { parseArchive, restoreArchive, FORMAT } from '../js/backup/archive.js';
import { _TEXTS } from '../js/backup/texts.js';

test('возврат из файла: недостающее добавляется, своё остаётся как есть', async () => {
  write('goals', [{ id: 'g1', text: 'Моя цель', done: false }]);
  write('waterlog', { '2026-11-10': true });
  write('love', null);
  const archive = parseArchive(JSON.stringify({
    format: FORMAT, version: 1,
    data: {
      goals: [{ id: 'g1', text: 'Старая версия', done: true }, { id: 'g2', text: 'Из файла', done: false }],
      waterlog: { '2026-11-10': false, '2026-11-11': true },
      love: { mine: 'words' },
    },
    photos: [], voices: [],
  }));
  const n = await restoreArchive(archive);
  assert.equal(n, 3, 'цель g2, день 11.11 и «языки любви»');
  const list = read('goals', []);
  assert.equal(list.find((g) => g.id === 'g1').text, 'Моя цель', 'своя цель не заменяется');
  assert.ok(list.some((g) => g.id === 'g2'));
  assert.deepEqual(read('waterlog', {}), { '2026-11-10': true, '2026-11-11': true });
  assert.deepEqual(read('love', null), { mine: 'words' });
  assert.equal(await restoreArchive(archive), 0, 'второй раз — всё уже на месте');
});

test('чужой файл — отказ', () => {
  assert.throws(() => parseArchive('{"hello":1}'), (e) => e.code === 'format');
  assert.throws(() => parseArchive('не json'), (e) => e.code === 'format');
});

test('черновик цели: номер и фото переходят в цель, потом — новый черновик', () => {
  resetDraft();
  const d = draft();
  setDraft({ text: 'Дом', photos: ['p1'] });
  assert.deepEqual(draftPhotoIds(), ['p1']);
  const g = goals.add('Дом', new Date(), { id: d.id, photos: draft().photos });
  assert.equal(g.id, d.id);
  assert.deepEqual(goals.all().find((x) => x.id === d.id).photos, ['p1']);
  resetDraft();
  assert.notEqual(draft().id, d.id);
  // Номер уже занят — цель получает новый
  const again = goals.add('Ещё', new Date(), { id: d.id });
  assert.notEqual(again.id, d.id);
});

test('тексты копии — одни ключи на трёх языках', () => {
  const keys = Object.keys(_TEXTS.ru).sort();
  for (const lang of ['ua', 'en']) assert.deepEqual(Object.keys(_TEXTS[lang]).sort(), keys, lang);
});

test('399: люди «Разбора» и «Единая анкета» возвращаются из файла; своё не меняется, повторов нет', async () => {
  const realFetch = globalThis.fetch;
  const posts = [];
  globalThis.fetch = async (url, init) => {
    if (init?.body) posts.push(JSON.parse(init.body));
    return { ok: true, status: 200, json: async () => ({ answers: { answers: { 'birth.date': '1982-10-26' } }, link: null }) };
  };
  try {
    write('account', { token: 't', userId: 'copy1', gender: 'male' });
    write('charts-people', [{ id: 'p9', name: 'Анна', date: '1990-01-01' }]);
    const archive = parseArchive(JSON.stringify({
      format: FORMAT, version: 1, photos: [], voices: [],
      data: { 'charts-people': [{ id: 'p1', name: 'Анна', date: '1990-01-01' }, { id: 'p2', name: 'Ольга', date: '1991-02-02' }] },
      anketa: { answers: { 'birth.date': '1981-10-26', 'life.smoke': '-', 'birth.time': '00:20' } },
    }));
    assert.equal(await restoreArchive(archive), 3, 'Ольга и два ответа');
    assert.deepEqual(read('charts-people', []).map((p) => p.name), ['Анна', 'Ольга']);
    assert.deepEqual(read('anketa', null).answers, { 'birth.date': '1982-10-26', 'life.smoke': '-', 'birth.time': '00:20' }, 'что было на сервере — осталось');
    assert.deepEqual(posts.at(-1).answers, read('anketa', null).answers, 'ушло на сервер');
    assert.equal(await restoreArchive(archive), 0);
    const { buildArchive } = await import('../js/backup/archive.js');
    const back = parseArchive(await (await buildArchive({ side: 'man' })).blob.text());
    assert.equal(back.anketa.answers['life.smoke'], '-', 'анкета входит в файл копии');
    assert.equal(back.data['charts-people'].length, 2);
  } finally { globalThis.fetch = realFetch; write('charts-people', []); }
});
