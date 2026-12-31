import { test as base } from 'node:test';
import { data, HAVE } from './library-data.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS } from '../js/checks/texts.js';
import { scaleResult, pickResult, tickResult, ledgerResult, weekOf, enough, itemsOf } from '../js/checks/data.js';

const test = HAVE ? base : base.skip; // тексты — в закрытом репозитории (library-data.js)
const [RU, UA, EN] = await Promise.all(['ru', 'ua', 'en'].map(async (l) => (await data('sheets', l))?.checks));

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

// Наш текст — только положительные слова (правило владельца 12.11.2026); слова автора — в quote / quoteEnd, их не трогаем
const NEGATIVE = {
  ru: /(^|[^а-яё])(не|нет|ни|без|никуда|ничего|никого|никогда|нигде|нельзя)(?=[^а-яё]|$)/i,
  ua: /(^|[^а-яіїєґ'’])(не|ні|нема|немає|без|нікуди|нічого|нікого|ніколи|ніде|жодн[а-яіїєґ]*)(?=[^а-яіїєґ'’]|$)/i,
  en: /\b(not|no|never|nothing|nobody|nowhere|none|nor|without|don[’']t|doesn[’']t|isn[’']t|aren[’']t|can[’']t|won[’']t|cannot)\b/i,
};
// Оценки запрещены («Красный флаг»)
const PRAISE = /молодец|умница|отлично|молодець|розумниця|well done|good girl|good boy/i;

function strings(v, where = '') {
  if (typeof v === 'string') return [[where, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => strings(x, `${where}[${i}]`));
  if (v && typeof v === 'object') {
    return Object.entries(v).filter(([k]) => k !== 'quote' && k !== 'quoteEnd').flatMap(([k, x]) => strings(x, where ? `${where}.${k}` : k));
  }
  return [];
}

/** Ключи анкеты по порядку: id, вид, ключи пунктов и групп — должны совпадать на трёх языках. */
const shape = (list) => list.map((c) => [c.id, c.type, c.book, c.parts.join(),
  (c.items || []).map((i) => `${i.key}:${(i.parts || []).join()}`).join(),
  (c.plus || []).map((i) => i.key).join(), (c.minus || []).map((i) => i.key).join(),
  (c.groups || []).map((g) => g.key).join()].join('|'));

test('анкеты: семь штук, одинаковые на ru / ua / en, у каждой — слова автора и подпись книги', () => {
  assert.deepEqual(RU.map((c) => c.id), ['wishes', 'wifemom', 'lovetie', 'trust', 'queen', 'storm', 'energy']);
  assert.deepEqual(shape(UA), shape(RU));
  assert.deepEqual(shape(EN), shape(RU));
  for (const list of [RU, UA, EN]) {
    for (const c of list) {
      assert.ok(c.title && c.lead && c.quote?.text, c.id);
      assert.ok(['mama', 'krizis'].includes(c.book), c.id);
      for (const i of c.items || []) {
        assert.ok(i.step, `${c.id}.${i.key}: шаг «с чего начать»`);
        if (c.type === 'pick') assert.ok(i.a && i.b, `${c.id}.${i.key}: пара`);
        else assert.ok(i.text, `${c.id}.${i.key}: текст`);
      }
    }
  }
  const keys = (o) => JSON.stringify(Object.keys(o).sort());
  assert.equal(keys(PACKS.ua), keys(PACKS.ru));
  assert.equal(keys(PACKS.en), keys(PACKS.ru));
});

test('анкеты: наш текст — без «не» и без оценок, на трёх языках', () => {
  for (const [lang, list] of [['ru', RU], ['ua', UA], ['en', EN]]) {
    for (const [where, text] of [...strings(list), ...strings(PACKS[lang])]) {
      assert.ok(!NEGATIVE[lang].test(text), `${lang}: ${where}: «${text}»`);
      assert.ok(!PRAISE.test(text), `${lang}: ${where}: оценка`);
    }
  }
});

test('анкеты: юбки — только у женской части; мужчине видны три анкеты', () => {
  const energy = RU.find((c) => c.id === 'energy');
  assert.deepEqual(energy.items.find((i) => i.key === 'skirt').parts, ['woman']);
  assert.deepEqual(RU.filter((c) => c.parts.includes('man')).map((c) => c.id), ['lovetie', 'trust', 'energy']);
});

test('итоги: шкала — сначала «Редко», потом «Иногда»; пары — где расти; отметки; счёт доверия', () => {
  const items = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
  const s = scaleResult(items, { a: 'sometimes', b: 'often', c: 'rarely' });
  assert.deepEqual(s.counts, { often: 1, sometimes: 1, rarely: 1 });
  assert.deepEqual(s.grow.map((i) => i.key), ['c', 'a']);
  const p = pickResult(items, { a: 'a', b: 'b' });
  assert.deepEqual([p.a, p.b, p.skipped], [1, 1, 1]);
  assert.deepEqual(p.grow.map((i) => i.key), ['b']);
  assert.deepEqual(tickResult(items, { c: true, a: true, b: false }).map((i) => i.key), ['a', 'c']);
  assert.deepEqual(ledgerResult({ plus: { x: true, y: false }, minus: { m: true, n: true, k: true } }), { plus: 1, minus: 3, need: 2 });
  assert.equal(weekOf(new Date(2026, 11, 11)), '2026-12-07'); // пятница → понедельник
  assert.equal(weekOf(new Date(2026, 11, 7)), '2026-12-07');
});

test('анкеты: стыковка — маршрут, стиль, строки в «Анкетах», синхронизация между телефонами', () => {
  assert.match(src('js/main.js'), /router\.define\('check', checkScreen\)/);
  assert.match(src('styles/app.css'), /js\/checks\/checks\.css/);
  assert.match(src('js/screens/goals/goals.js'), /surveyLinks\(part\)/);
  assert.match(src('js/sync/sync.js'), /key: 'checks', kind: 'checks', type: 'map'/);
});

test('разбор 28.12.2026: вывод с двух третей ответов; пары с условием; женщина в поиске; кому анкета', () => {
  assert.deepEqual([18, 17, 16].map(enough), [12, 12, 11]);
  for (const list of [RU, UA, EN]) {
    const by = (id) => list.find((c) => c.id === id);
    const n = (part) => itemsOf(by('energy'), part).length;
    assert.deepEqual([n('woman'), n('man')], [17, 16], 'сколько обещано во вступлении (leadCount)');
    assert.match(by('energy').lead, /\{n\}/);
    assert.ok(by('queen').note && by('queen').items.find((i) => i.key === 'dad').when);
    const storm = by('storm');
    assert.equal(itemsOf(storm, 'woman', 'single').length, storm.items.length - 1);
    for (const i of itemsOf(storm, 'woman', 'single')) assert.ok(typeof i.step === 'string' && !/муж|чоловік|husband/i.test(i.step), i.key);
    assert.ok(itemsOf(storm, 'woman', 'married').every((i) => typeof i.step === 'string'));
  }
  assert.equal(pickResult([{ key: 'a' }, { key: 'b', when: 'Если…' }], { a: 'a' }).skipped, 0);
  for (const pack of Object.values(PACKS)) assert.ok(pack.ledgerEven && pack.ledgerHit && pack.early);
});
