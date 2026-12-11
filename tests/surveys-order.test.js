import { test } from 'node:test';
import assert from 'node:assert/strict';
import { surveysOpen, weeksDone, ORDER, START_OPEN, DAYS_FOR_WEEK } from '../js/surveys-order/order.js';
import { PACKS } from '../js/surveys-order/texts.js';

/* Очередь анкет (владелец 11.12.2026: «открыты 1–3 топовые, остальные открываются по прохождению недели»). */
const at = (iso) => ({ createdAt: `${iso}T10:00:00` });
const days = (...isos) => isos.map(at);

test('очередь: сначала три, у неё — языки любви, единая анкета, желания; у него — языки, анкета, силы', () => {
  assert.equal(START_OPEN, 3);
  assert.equal(DAYS_FOR_WEEK, 4);
  const her = surveysOpen({ part: 'woman', profile: 'married', entries: [], startIso: '2026-12-01', todayIso: '2026-12-02' });
  assert.deepEqual([...her.open], ['love', 'anketa', 'wishes']);
  assert.equal(her.next, 'honest');
  const him = surveysOpen({ part: 'man', profile: 'married', entries: [], startIso: '2026-12-01', todayIso: '2026-12-02' });
  assert.deepEqual([...him.open], ['love', 'anketa', 'energy']);
  // все анкеты обеих частей — в очереди без повторов
  for (const list of Object.values(ORDER)) assert.equal(new Set(list).size, list.length);
});

test('неделя пройдена — 4 дня из 7 с заданием дня: открывается следующая; 3 дня — ещё нет', () => {
  const start = '2026-12-01'; // неделя 1: 1–7 декабря, неделя 2: 8–14
  assert.deepEqual(weeksDone(days('2026-12-01', '2026-12-02', '2026-12-03'), start, '2026-12-05'), { weeks: 0, now: 3, week: 1 });
  const four = days('2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05');
  assert.equal(weeksDone(four, start, '2026-12-05').weeks, 1);
  const r = surveysOpen({ part: 'woman', profile: 'married', entries: [...four, ...days('2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11')], startIso: start, todayIso: '2026-12-11' });
  assert.deepEqual([...r.open], ['love', 'anketa', 'wishes', 'honest', 'wifemom']);
  assert.equal(r.next, 'about');
});

test('начатая анкета остаётся открытой; администратор видит всё; «в поиске» — без «Жены или только мамы?»', () => {
  const used = surveysOpen({ part: 'woman', profile: 'married', entries: [], startIso: '2026-12-01', todayIso: '2026-12-02', used: (id) => id === 'chakra' });
  assert.ok(used.open.has('chakra'));
  const adm = surveysOpen({ part: 'woman', profile: 'married', entries: [], startIso: null, admin: true });
  assert.equal(adm.open.size, ORDER.woman.length);
  assert.equal(adm.next, null);
  const single = surveysOpen({ part: 'woman', profile: 'single', entries: [], startIso: null, admin: true });
  assert.ok(!single.order.includes('wifemom'));
});

test('надписи очереди — одни ключи на ru / ua / en, без «не»', () => {
  const keys = (o) => Object.keys(o).sort().join();
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
  assert.ok(!/(^|[^а-яё])(не|нет|без)(?=[^а-яё]|$)/i.test(Object.values(PACKS.ru).join(' ')));
  assert.ok(!/(^|[^а-яіїєґ'’])(не|ні|без)(?=[^а-яіїєґ'’]|$)/i.test(Object.values(PACKS.ua).join(' ')));
  assert.ok(!/\b(not|no|never|without)\b/i.test(Object.values(PACKS.en).join(' ')));
});
