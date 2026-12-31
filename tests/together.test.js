// «Общие анкеты» пары (js/together/, владелец 04.12.2026): своё уходит в пару, партнёр читается, сверка языков любви
// и чек-листа чакр, партнёр для «Карт рождения».
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { write, clearAll } from '../js/core/store.js';
import * as side from '../js/side/side.js';
import { setLang } from '../js/core/i18n.js';
import * as circles from '../js/circles/circles.js';
import * as together from '../js/together/share.js';
import { PACKS } from '../js/together/texts.js';

const SHE = '11111111-1111-1111-1111-111111111111';
const HE = '22222222-2222-2222-2222-222222222222';
const short = (id) => circles.short(id);

/** Сервер-заглушка связанной пары: записи по номеру правки. */
function fakeServer(me, members = 2) {
  const state = { version: 0, items: [] };
  const all = [{ id: SHE, role: 'partner', name: 'Анна', side: 'woman', hasLogin: true }, { id: HE, role: 'partner', name: 'Андрей', side: 'man', hasLogin: true }];
  const handler = async (path, { body } = {}) => {
    if (path === '/api/gsl/circles') return [{ id: 'c1', kind: 'pair', me, role: 'partner', version: state.version, members: all.slice(0, members) }];
    if (path === '/api/gsl/circles/c1/sync') {
      for (const r of body.changes || []) {
        const had = state.items.find((x) => x.kind === r.kind && x.id === r.id);
        state.version += 1;
        if (had) Object.assign(had, r, { version: state.version });
        else state.items.push({ ...r, author: me, version: state.version });
      }
      const changes = state.items.filter((x) => x.version > body.cursor).map(({ version, ...x }) => x);
      return { cursor: state.version, changes, more: false, rejected: [] };
    }
    throw new Error(`неожиданный адрес ${path}`);
  };
  return { state, handler };
}

beforeEach(() => {
  clearAll();
  side._use('woman');
  setLang('ru');
  write('account', { token: 't', userId: SHE, gender: 'female' });
});

test('своё уходит в пару: рождение, языки любви, чакры «У вас дома»; повтор ничего не шлёт; стёрла — убрано', async () => {
  const srv = fakeServer(SHE);
  circles._useRequest(srv.handler);
  await circles.refresh();
  write('anketa', { answers: { 'birth.date': '1990-05-17', 'birth.time': '08:30' } });
  write('love', { me: 'touch', me2: 'words', him: 'service' });
  write('chakra-test', { mode: 'together', now: [{ p1: ['M'], place: [], p2: [true] }], par: [{ p1: [], place: [], p2: [] }] });
  together.share();
  await circles.refresh();
  const kinds = srv.state.items.map((x) => x.kind).sort();
  assert.deepEqual(kinds, ['birth', 'chakra', 'lovelang']);
  assert.equal(srv.state.items.find((x) => x.kind === 'birth').data.date, '1990-05-17');
  assert.equal(srv.state.items.find((x) => x.kind === 'birth').id, short(SHE));

  const v = srv.state.version;
  together.share();
  await circles.refresh();
  assert.equal(srv.state.version, v, 'ничего не изменилось — ничего не ушло');

  // В паре «У вас дома» уходит при любом режиме (владелец 04.12.2026: «неважно, живём вместе или встречаемся»)
  write('chakra-test', { mode: 'apart', now: [{ p1: ['W'], place: [], p2: [] }], par: [{ p1: [], place: [], p2: [] }] });
  together.share();
  await circles.refresh();
  const ch = srv.state.items.find((x) => x.kind === 'chakra');
  assert.ok(!ch.deletedAt && ch.data.now[0].p1[0] === 'W', '«Встречаемся» — тоже сверяется');

  write('chakra-test', { mode: 'apart', now: [{ p1: [], place: [], p2: [] }], par: [] });
  together.share();
  await circles.refresh();
  assert.ok(srv.state.items.find((x) => x.kind === 'chakra').deletedAt, 'ответы стёрты — из пары убрано');
});

test('пары ещё нет (второй не вошёл) — ничего не шлём', async () => {
  const srv = fakeServer(SHE, 1);
  circles._useRequest(srv.handler);
  await circles.refresh();
  write('anketa', { answers: { 'birth.date': '1990-05-17' } });
  together.share();
  await circles.refresh();
  assert.equal(srv.state.items.length, 0);
  assert.equal(together.chartsPartner(), null);
});

test('партнёр: его записи читаются, он сам — в «Картах рождения» с его датой', async () => {
  const srv = fakeServer(SHE);
  circles._useRequest(srv.handler);
  await circles.refresh();
  srv.state.version += 1;
  srv.state.items.push({ kind: 'birth', id: short(HE), author: HE, data: { date: '1988-02-03', time: '', city: null }, updatedAt: new Date().toISOString(), deletedAt: null, version: srv.state.version });
  await circles.refresh();
  assert.equal(together.theirs('birth').date, '1988-02-03');
  const p = together.chartsPartner();
  assert.deepEqual([p.id, p.name, p.role, p.date, p.fromPair], ['pair', 'Андрей', 'partner', '1988-02-03', true]);
});

test('языки любви: совпало / близко / по-разному / мало данных', () => {
  assert.equal(together.loveMatch(['touch', 'words'], ['touch', null]), 'same');
  assert.equal(together.loveMatch(['touch', 'words'], ['words', 'gifts']), 'near');
  assert.equal(together.loveMatch(['touch', null], ['gifts', 'time']), 'apart');
  assert.equal(together.loveMatch([null, null], ['gifts']), null);
});

test('чакры: сверяются только вопросы, где ответили оба; жильё — своей строкой; «Да · Нет» — тоже', () => {
  const sections = [{
    title: '1-я чакра — x',
    p1: [{ t: 'Кто платит?', score: { M: 'ok' } }, { t: 'Чьё жильё?', score: { home: true, place: {} } }, { t: 'Кто готовит?', score: {} }],
    p2: { who: 'woman', items: [{ now: 'Тебе спокойно?' }, { now: 'Тебе тепло?' }] },
  }];
  const a = { now: [{ p1: ['M', 'W', 'B'], place: [null, 'his'], p2: [true, false] }] };
  const b = { now: [{ p1: ['M', 'M'], place: [null, 'hers'], p2: [true] }] };
  const [c] = together.chakraPairs(sections, a, b);
  const got = c.items.map((x) => `${x.part}:${x.j}:${x.same ? '=' : '≠'}`);
  assert.deepEqual(got, ['p1:0:=', 'place:1:≠', 'p1:1:≠', 'p2:0:='], 'третий вопрос и второй «Да · Нет» — ответил один');
  assert.deepEqual(together.chakraPairs(sections, a, null), []);
});

test('надписи: одни и те же ключи на трёх языках, только положительные слова', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !('woman' in v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
  const base = keys(PACKS.ru).sort();
  for (const l of ['ua', 'en']) assert.deepEqual(keys(PACKS[l]).sort(), base, l);
  const words = (o) => Object.values(o).flatMap((v) => (v && typeof v === 'object' ? words(v) : [String(v)]));
  for (const text of words(PACKS.ru)) assert.ok(!/(^|[^а-яё])(не|нет|ни|без)([^а-яё]|$)/i.test(text), `«${text}»`);
  for (const text of words(PACKS.ua)) assert.ok(!/(^|[^а-яіїєґ’])(не|ні|немає|без)([^а-яіїєґ’]|$)/i.test(text), `«${text}»`);
});

test('сервер вернул запись с переставленными полями (jsonb) — повторно не шлём, круга нет (05.12.2026: «буквы не печатаются»)', async () => {
  const srv = fakeServer(SHE);
  // Как Postgres jsonb: поля в другом порядке
  const sortKeys = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().reverse().map((k) => [k, sortKeys(v[k])])) : v);
  const handler = async (path, opts) => {
    const res = await srv.handler(path, opts);
    if (path.endsWith('/sync')) return { ...res, changes: res.changes.map((x) => ({ ...x, data: sortKeys(x.data) })) };
    return res;
  };
  circles._useRequest(handler);
  await circles.refresh();
  write('anketa', { answers: { 'birth.date': '1990-05-17', 'birth.time': '08:30', 'birth.city': { name: 'Киев', lat: 50.45, lon: 30.52 } } });
  write('love', { me: 'touch', me2: 'words', him: 'service' });
  together.share();
  await circles.refresh();
  const v = srv.state.version;
  for (let i = 0; i < 5; i++) {
    together.share();
    await circles.refresh();
  }
  assert.equal(srv.state.version, v, 'после первой отправки — ни одной лишней');
  assert.ok(circles.sameData({ a: 1, b: { c: 2, d: [1, { e: 3, f: 4 }] } }, { b: { d: [1, { f: 4, e: 3 }], c: 2 }, a: 1 }));
  assert.ok(!circles.sameData({ a: [1, 2] }, { a: [2, 1] }), 'порядок в списке — важен');
});

test('вкладка «Анкеты» (05.12.2026): только итоги пары — ссылка в личную анкету только «заполнить свою», когда своя пустая', async () => {
  const { readFileSync } = await import('node:fs');
  const view = readFileSync(new URL('../js/together/view.js', import.meta.url), 'utf8');
  assert.doesNotMatch(view, /gt\('(anketa|love|chakra)\.open'\)/, 'ссылок «Открыть анкету» больше нет');
  for (const k of ['anketa.fill', 'love.fill', 'chakra.fill', 'charts.fill', 'love.waitTheirs', 'chakra.waitTheirs', 'anketa.waitTheirs', 'love.tip']) assert.match(view, new RegExp(k.replace('.', '\.')), k);
  for (const l of ['ru', 'ua', 'en']) for (const k of ['open', 'wait']) {
    assert.equal(PACKS[l].love[k], undefined, `${l}: love.${k} убран`);
    assert.equal(PACKS[l].chakra[k], undefined, `${l}: chakra.${k} убран`);
  }
});

test('язык любимого для программы (05.12.2026): его собственная анкета важнее наблюдения; наблюдение можно удалить', async () => {
  const love = await import('../js/love/love.js');
  const srv = fakeServer(SHE);
  circles._useRequest(srv.handler);
  write('love', { me: 'touch', him: 'gifts', him2: 'words' });
  await circles.refresh();
  // Пока его анкеты нет — по наблюдению
  assert.deepEqual(love.partnerKinds(), { kind: 'gifts', kind2: 'words', source: 'mine' });
  // Он прошёл анкету о себе — в пару пришли его языки
  srv.state.version += 1;
  srv.state.items.push({ kind: 'lovelang', id: short(HE), author: HE, data: { me: 'service', me2: 'time', him: 'touch' }, updatedAt: new Date().toISOString(), deletedAt: null, version: srv.state.version });
  await circles.refresh();
  assert.deepEqual(love.partnerKinds(), { kind: 'service', kind2: 'time', source: 'theirs' });
  assert.equal(love.partnerTouch(), false, 'прикосновения — по его анкете, а у него их нет');
  // Удалить своё наблюдение — его анкета остаётся
  love.clearObserved();
  assert.equal(love.choices().him, null);
  assert.equal(love.choices().me, 'touch', 'свой язык не тронут');
  assert.equal(love.partnerKinds().source, 'theirs');
});

test('398: новый браузер, анкета ещё не пришла с сервера — дата рождения в паре не стирается; стёрли сами — убирается', async () => {
  const srv = fakeServer(SHE);
  srv.state.version = 1;
  srv.state.items.push({ kind: 'birth', id: short(SHE), author: SHE, data: { date: '1990-05-17', time: '', city: null }, updatedAt: '2026-12-01T00:00:00.000Z', deletedAt: null, version: 1 });
  circles._useRequest(srv.handler);
  await circles.refresh();
  together.share();
  await circles.refresh();
  assert.equal(srv.state.items[0].deletedAt, null);
  assert.equal(srv.state.items[0].data.date, '1990-05-17');
  write('anketa', { answers: { 'life.smoke': '-' }, sent: true });
  together.share();
  await circles.refresh();
  assert.ok(srv.state.items[0].deletedAt, 'анкета известна, даты в ней нет — убрана');
});
