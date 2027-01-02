// «Единая анкета партнёра» (js/anketa/, владелец 26.11.2026): ответы на телефоне, языки любви и интим — без повторов
// (берутся из «Пяти языков любви» и «Карты желаний»), ссылка — на сайт GSL; экраны и стыковка на месте.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { write, read, clearAll } from '../js/core/store.js';
import * as data from '../js/anketa/data.js';
import * as map from '../js/intim/map.js';
import { at } from '../js/anketa/texts.js';
import { upgrade, isHidden } from '../js/anketa/upgrade.js';
import * as source from '../js/program/source.js';

const realFetch = globalThis.fetch;
let sent = [];
beforeEach(() => {
  clearAll();
  sent = [];
  write('account', { token: 't', userId: 'u1', gender: 'female' });
  globalThis.fetch = async (url, init) => {
    sent.push({ url, body: init?.body ? JSON.parse(init.body) : null });
    return { ok: true, status: 200, json: async () => ({ ok: true, token: 'abcdefghijklmnop1234' }) };
  };
});
afterEach(() => { globalThis.fetch = realFetch; });

test('ответ хранится на телефоне; снять — пусто; уходит на сервер', async () => {
  data.set('life.smoke', '-');
  data.set('home.living', 'together');
  assert.equal(data.get('life.smoke'), '-');
  data.set('life.smoke', undefined);
  assert.equal(data.get('life.smoke'), undefined);
  assert.equal(read('anketa').sent, false, 'ещё не отправлено');
  await data.send();
  assert.equal(sent[0].body, null, 'новый телефон — сначала спросил сервер');
  assert.match(sent[1].url, /\/api\/gsl\/anketa$/);
  assert.deepEqual(sent[1].body.answers, { 'home.living': 'together' });
  assert.equal(read('anketa').sent, true);
});

test('без повторов: интим — отметки «Карты желаний»; языков любви в анкете нет (владелец 05.12.2026: «перегружена»)', () => {
  write('love', { me: 'touch', me2: 'time' });
  map.setMark('touch.kiss', 'yes');
  map.setMark('open.swing', 'maybe');
  const p = data.payload();
  assert.equal(p.answers['life.love'], undefined, 'языки любви в анкету больше не уходят');
  assert.deepEqual(p.intim, { 'touch.kiss': 'yes', 'open.swing': 'maybe' });
  assert.equal(data.loveAuto, undefined);
});

test('карты желаний на телефоне ещё нет — отметки не шлём (сервер оставит прежние)', () => {
  assert.equal('intim' in data.payload(), false);
  map.setMark('touch.kiss', 'yes');
  map.setMark('touch.kiss', 'yes'); // снять — карта есть, но пустая
  assert.deepEqual(data.payload().intim, {});
});

test('ссылка — постоянная, на сайт GSL (из APK и с ПК та же)', async () => {
  const url = await data.link();
  assert.equal(url, 'https://presidenta.github.io/gsl-woman/anketa.html#abcdefghijklmnop1234');
  sent = [];
  assert.equal(await data.link(), url);
  assert.equal(sent.length, 0, 'второй раз — без запроса');
});

await import('../js/anketa/texts-guest.js');

test('ответы гостя: одна отправка за раз, обрыв — повтор, ничего не теряется', async () => {
  const { createSender } = await import('../js/anketa/sender.js');
  const queue = [];
  const timers = { setTimeout: (fn, ms) => { queue.push([fn, ms]); return queue.length; }, clearTimeout: (id) => { if (queue[id - 1]) queue[id - 1][0] = null; } };
  const tick = async () => { for (const q of [...queue]) { const [fn] = q; q[0] = null; if (fn) await fn(); } await new Promise((r) => setImmediate(r)); };
  let value = 0;
  let net = true;
  const got = [];
  const states = [];
  const s = createSender({ timers, onState: (x) => states.push(x), post: async () => { const v = value; if (!net) throw new Error('offline'); got.push(v); } });
  for (value = 1; value < 5; value += 1) s.touch();
  value = 4;
  await tick();
  assert.deepEqual(got, [4], 'четыре ответа подряд — одна отправка');
  net = false;
  value = 5; s.touch();
  await tick();
  assert.equal(states.at(-1), 'waiting');
  assert.equal(s.dirty, true);
  assert.equal(await s.flush(), false);
  net = true;
  await s.now();
  assert.deepEqual(got, [4, 5]);
  assert.equal(s.dirty, false);
  const bad = createSender({ timers, onState: (x, e) => states.push([x, e?.message]), post: async () => { throw Object.assign(new Error('moved'), { status: 409 }); } });
  bad.touch();
  assert.equal(await bad.flush(), false);
  assert.deepEqual(states.at(-1), ['stopped', 'moved'], 'отказ сервера — не повторяем');
});

test('чужая ссылка: берётся из вставленного текста; строка согласия на трёх языках', async () => {
  const { tokenFrom } = await import('../js/anketa/invite-link.js');
  const t = 'AbC_-123456789012345678x';
  for (const s of [t, `https://presidenta.github.io/gsl-woman/anketa.html#${t}`, `Заполни анкету: https://presidenta.github.io/gsl-woman/anketa.html#${t} жду`]) assert.equal(tokenFrom(s), t);
  for (const s of ['', 'https://example.com', null, 'короткая']) assert.equal(tokenFrom(s), null);
  assert.match(at('consent'), /сразу видит твои ответы, комментарии и то, в чём вы совпадаете/);
});

test('надписи: итог без процентов, по ссылке — «Ты уже в проекте?»', () => {
  assert.equal(at('totals', { a: 12, b: 3, c: 4 }), 'совпало 12 · попробовать 3 · обсудить 4');
  assert.ok(!/%/.test(at('totals', { a: 1, b: 1, c: 1 })));
  assert.match(at('guestFrom', { name: 'Анна' }), /Анна/);
  assert.ok(at('in.question') && at('in.no'));
});

test('стыковка: экран #/anketa, стиль, страница гостя, ссылки из «Анкет», «В поиске», «Знакомства», «Мы»', () => {
  const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  assert.match(src('js/main.js'), /router\.define\('anketa', anketaScreen\)/);
  assert.match(src('styles/app.css'), /js\/anketa\/anketa\.css/);
  assert.match(src('anketa.html'), /dist\/anketa\.js/);
  assert.match(src('anketa.html'), /noindex/);
  // анкета и сразу под ней — ответы; порядок анкет — очередь (js/surveys-order/, 11.12.2026)
  assert.ok(!src('js/screens/goals/goals.js').includes('#/anketa?result'), 'ответы — внутри анкеты, отдельного пункта нет');
  assert.match(src('js/screens/search/search.js'), /anketaLink/);
  assert.match(src('js/screens/meet/meet.js'), /anketaLink/);
  // «Мы»: итог «Единой анкеты» — во вкладке «Анкеты» (together/view.js), отдельная строка-дубль убрана (владелец 05.12.2026)
  assert.doesNotMatch(src('js/screens/us/us.js'), /#\/anketa\?result/);
  assert.match(src('js/together/view.js'), /resultView\(p\.result/);
});

test('324: «Интим 18⁺» в анкете — «+ / − / ?», как все блоки, и свои пункты; «−» только для себя', () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const form = read('../js/anketa/form.js');
  assert.match(form, /const TRI_MARK = \{ '\+': 'yes', '\?': 'maybe', '-': 'no' \}/);
  assert.match(form, /toggles\(TRI, MARK_TRI\[intim\.marks\(\)\[key\]\]/);
  assert.doesNotMatch(form, /anketa-seg--two/);
  assert.match(form, /intim\.addOwn \? intimAdd\(s\.key, intim\) : null/);
  const map = read('../js/intim/map.js');
  assert.match(map, /if \(!MARKS\.includes\(a\) \|\| !MARKS\.includes\(b\)\) return null/); // «−» не совпадение
  assert.match(map, /if \(off \|\| !MARKS\.includes\(mark\)\)/); // «−» не уходит в пару
  assert.match(read('../js/anketa/data.js'), /intim: myMarks\(\), shareIntim/); // 327: все отметки, с «−», и согласие
  assert.match(read('../js/screens/anketa/anketa.js'), /own: ownList,\s*addOwn,/);
});

test('327: отметка «−» хранится и уходит в анкету (её видит второй), но совпадением карты не считается', () => {
  assert.equal(map.matchOf('no', 'yes'), null);
  assert.equal(map.matchOf('maybe', 'yes'), 'soft');
  map.setMark('tender.kiss', 'yes');
  map.setMark('tender.hug', 'no');
  assert.equal(map.myMarks()['tender.hug'], 'no');
  assert.deepEqual(data.payload().intim, { 'tender.kiss': 'yes', 'tender.hug': 'no' });
  // согласие показывать интим тем, кто заполнил по ссылке: по умолчанию — нет
  assert.equal(data.payload().shareIntim, false);
  data.setShareIntim(true);
  assert.equal(data.payload().shareIntim, true);
  assert.equal(data.shareIntim(), true);
});

/* 395 (27.12.2026): сервер хранит анкету целиком — новый браузер не должен стирать её своей одной строкой */
const server = (answers, onPost = () => {}) => {
  globalThis.fetch = async (url, init) => {
    const body = init?.body ? JSON.parse(init.body) : null;
    sent.push({ url, body });
    if (body) onPost();
    return { ok: true, status: 200, json: async () => (body ? { ok: true } : { answers: { answers, shareIntim: true }, link: null }) };
  };
};

test('395: новый браузер — вписали дату, прежние ответы на сервере целы', async () => {
  server({ 'life.smoke': '-', 'birth.date': '1986-07-01', 'birth.time': '00:00' });
  data.set('birth.date', '1986-07-02');
  assert.equal(await data.saveNow(), true);
  assert.deepEqual(sent.at(-1).body.answers, { 'life.smoke': '-', 'birth.date': '1986-07-02', 'birth.time': '00:00' });
  assert.equal(sent.at(-1).body.shareIntim, true, 'согласие, данное раньше, осталось');
  data.set('life.smoke', undefined); // дальше снятое — снято, с сервера не возвращается
  await data.saveNow();
  assert.deepEqual(sent.at(-1).body.answers, { 'birth.date': '1986-07-02', 'birth.time': '00:00' });
});

test('395: новый браузер открыл настройки — данные рождения пришли с сервера; введённое, пока ждали, не потеряно', async () => {
  server({ 'birth.date': '1986-07-01', 'birth.time': '00:00' });
  const wait = data.pull();
  data.set('birth.time', '10:30');
  assert.equal(await wait, true);
  assert.equal(data.get('birth.date'), '1986-07-01');
  assert.equal(data.get('birth.time'), '10:30');
  assert.deepEqual(sent.at(-1).body.answers, { 'birth.date': '1986-07-01', 'birth.time': '10:30' });
  assert.match(readFileSync(new URL('../js/screens/settings/settings.js', import.meta.url), 'utf8'), /pullBirth\(ctx\);/);
});

test('395: поменяли, пока отправлялось, — новая правка ждёт своей отправки; сервер молчит — false', async () => {
  let once = false;
  server({}, () => { if (!once) { once = true; data.set('birth.time', '11:00'); } });
  data.set('birth.time', '10:00');
  await data.saveNow();
  assert.equal(read('anketa').sent, false);
  await data.send();
  assert.equal(sent.at(-1).body.answers['birth.time'], '11:00');
  assert.equal(read('anketa').sent, true);
  globalThis.fetch = async () => { throw new Error('нет сети'); };
  assert.equal(await data.saveNow(), false);
  assert.equal(data.get('birth.time'), '11:00');
});

/* 398 (27.12.2026): «куда делись результаты Пифагора, Ладини, Human Design» */
test('398: новый браузер, любой экран — свои данные рождения приходят сами, один раз; есть на телефоне — без запросов', async () => {
  write('account', { token: 't', userId: 'n1', gender: 'male' });
  server({ 'birth.date': '1986-07-01' });
  let drawn = 0;
  data.ensure(() => { drawn += 1; });
  data.ensure(() => { drawn += 1; });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(data.get('birth.date'), '1986-07-01');
  assert.equal(drawn, 1);
  assert.equal(sent.length, 1, 'один запрос');
  data.ensure(() => { drawn += 1; });
  assert.equal(sent.length, 1, 'дальше — без запросов');
  assert.match(readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), /anketaData\.ensure\(scheduleQuietDraw\);\n\s*together\.share\(\);/);
});

test('398: на том же телефоне вошёл другой — чужих данных он не видит, и в его кабинет они не уходят', async () => {
  server({});
  data.set('birth.date', '1982-10-26');
  await data.saveNow();
  write('account', { token: 't2', userId: 'u2', gender: 'female' });
  assert.equal(data.get('birth.date'), undefined);
  server({ 'birth.date': '1990-05-05' });
  await data.pull();
  assert.equal(data.get('birth.date'), '1990-05-05');
  await data.saveNow();
  assert.deepEqual(sent.at(-1).body.answers, { 'birth.date': '1990-05-05' });
});

test('398: запись без подписи (до 398) — того, кто вошёл: ничего не пропало', () => {
  write('anketa', { answers: { 'birth.date': '1982-10-26' }, sent: true, link: null });
  assert.equal(data.get('birth.date'), '1982-10-26');
  assert.equal(data.known(), true);
});

/* 28.12.2026: новая анкета — прежние ответы переносятся (js/anketa/upgrade.js) */
const anketa2 = {
  version: 2, two: ['leisure.yoga'],
  splits: {
    'life.alcohol': { 'life.drinking': { '-': 'no' } },
    'life.lark': { 'life.rhythm': { '+': 'lark' } },
    'life.owl': { 'life.rhythm': { '+': 'owl' } },
    'open.money_help': { 'open.money_help_hard': '+', 'open.money_help_start': '+' },
    'home.laundry': { 'home.laundry_wash': '+-?n' },
    'leisure.nails': {},
  },
};

test('новая анкета: ясное переносится, неясное — ответить заново, новый ответ главнее, прежнее — в old', () => {
  const r = upgrade({ 'life.alcohol': '-', 'open.money_help': { give: '-', want: '+' }, 'home.laundry': 'need', 'leisure.nails': '+', 'leisure.yoga': '?', 'home.cook': '+' }, anketa2);
  assert.deepEqual(r.answers, { 'home.cook': '+', 'life.drinking': 'no', 'open.money_help_hard': { want: '+' }, 'open.money_help_start': { want: '+' }, 'home.laundry_wash': 'need' });
  assert.equal(r.old['leisure.nails'], '+');
  assert.equal(r.old['leisure.yoga'], '?');
  assert.deepEqual(upgrade({ 'life.alcohol': '+' }, anketa2), { answers: {}, old: { 'life.alcohol': '+' } });
  assert.deepEqual(upgrade({ 'life.lark': '+', 'life.owl': '+' }, anketa2).answers, {}, 'и жаворонок, и сова — неясно');
  assert.equal(upgrade({ 'life.alcohol': '-', 'life.drinking': 'feast' }, anketa2).answers['life.drinking'], 'feast');
  assert.deepEqual(upgrade({ 'life.alcohol': '-' }, {}).answers, { 'life.alcohol': '-' }, 'анкета ещё прежняя — как было');
});

test('новая анкета: ответы на телефоне — сразу по ней, снятое не возвращается; на сервер — с номером анкеты и прежними ответами', async () => {
  source._use({ version: 'x', langs: { ru: { anketa: anketa2 } } });
  try {
    write('anketa', { answers: { 'life.alcohol': '-', 'home.cook': '+' }, sent: true, link: null });
    assert.equal(data.get('life.drinking'), 'no');
    assert.equal(data.get('life.alcohol'), undefined);
    data.set('life.drinking', undefined);
    assert.equal(data.get('life.drinking'), undefined, 'сняли — снято');
    await data.send();
    assert.deepEqual(sent.at(-1).body, { answers: { 'home.cook': '+' }, shareIntim: false, v: 2, old: { 'life.alcohol': '-' } });
    // файл копии, сохранённый до новой анкеты
    write('anketa', { answers: { 'home.cook': '+' }, sent: true, link: null });
    assert.equal(await data.fromCopy({ answers: { 'life.alcohol': '-', 'home.cook': '-' } }), 1);
    assert.equal(data.get('life.drinking'), 'no');
    assert.equal(data.get('home.cook'), '+');
  } finally {
    source._use(null);
  }
});

test('анкета в три шага: знак внутри квадратика, слова-кнопки с квадратиком, «Шаг 1 из 3»', () => {
  const file = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const form = file('../js/anketa/form.js');
  const css = file('../js/anketa/anketa.css');
  assert.match(form, /class: 'anketa-check__box'/);
  assert.match(css, /\.anketa-check\[aria-checked='true'\] \.anketa-check__box::after/);
  assert.match(css, /\.anketa-checks \{ display: flex; flex-wrap: wrap/);
  assert.match(css, /\.anketa-sq__b \{[^}]*width: 42px; height: 42px/);
  assert.doesNotMatch(form, /segmented/, 'один вид знаков во всей анкете');
  assert.equal(at('stepNow', { n: 1, m: 3 }), 'Шаг 1 из 3');
  assert.match(at('pickMany'), /несколько/);
  assert.equal(at('give', { part: 'woman' }), 'Готова давать');
  assert.equal(at('give', { part: 'man' }), 'Готов давать');
});

test('анкета 3: интерес — выбран или пуст; цель «семья» включает серьёзные отношения; лишний вопрос скрыт, пока условия сошлись', () => {
  const form = {
    splits: { 'life.union_steady': { 'life.goal': { '+': 'serious' } }, 'life.union_family': { 'life.goal': { '+': 'family' } }, 'life.union_free': { 'life.goal': { '+': 'light' } } },
    covers: { 'life.goal': { family: 'serious' } }, two: ['leisure.yoga'], one: ['leisure.yoga', 'leisure.gym'],
  };
  assert.deepEqual(upgrade({ 'leisure.yoga': '-', 'leisure.gym': '+' }, form), { answers: { 'leisure.gym': '+' }, old: { 'leisure.yoga': '-' } });
  assert.deepEqual(upgrade({ 'life.union_steady': '+', 'life.union_family': '+' }, form).answers, { 'life.goal': 'family' });
  assert.deepEqual(upgrade({ 'life.union_steady': '+', 'life.union_free': '+' }, form).answers, {});
  const nanny = { hideIf: [['life.kids_have', '-'], ['life.kids_want', '-']] };
  const seen = (a) => !isHidden(nanny, (k) => a[k]);
  assert.deepEqual([seen({}), seen({ 'life.kids_have': '-' }), seen({ 'life.kids_have': '-', 'life.kids_want': '-' }), seen({ 'life.kids_have': '-', 'life.kids_want': '?' })], [true, true, false, true]);
  assert.equal(isHidden({}, () => '-'), false);
});

test('«Честный тест» — вторая анкета: после главной и перед «7 чакр», свой экран и итог, в главной её нет', async () => {
  const file = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const { surveysOrder, FREE } = await import('../js/surveys-order/order.js');
  for (const part of ['woman', 'man']) assert.deepEqual(surveysOrder(part, 'married').slice(0, 4), ['anketa', 'deal', 'chakra', 'love']);
  assert.ok(FREE.includes('deal'));
  assert.match(file('../js/main.js'), /router\.define\('deal', dealScreen\)/);
  const goals = file('../js/screens/goals/goals.js');
  assert.match(goals, /const deal = \[link\('#\/deal'/);
  assert.match(goals, /extra: rows\(order\.slice\(order\.indexOf\('chakra'\)\)\)/);
  assert.match(file('../js/anketa/form.js'), /\.\.\.SECOND\]\.includes\(b\.key\)/);
  assert.match(file('../js/anketa/public.js'), /mode === 'second'\) drawSecond\(\)/, 'гость заполняет обе по одной ссылке');
  assert.match(file('../js/together/view.js'), /secondResultView\(p\.result/);
});

test('отправка участнику и по ссылке — одни слова на трёх языках; согласие — только «Соединить» (владелец 02.01.2027)', async () => {
  const src = (f) => readFileSync(new URL(`../js/anketa/${f}`, import.meta.url), 'utf8');
  for (const f of ['texts-send.js', 'texts-guest.js']) {
    const keys = [...src(f).matchAll(/^ {2}'((?:send|invite|in)\.[A-Za-z]+)':/gm)].map((m) => m[1]);
    const n = Object.values(Object.groupBy(keys, (k) => k)).map((x) => x.length);
    assert.ok(keys.length > 30 && n.every((x) => x === 3), `${f}: у каждой надписи три языка`);
  }
  // Окно в приложении, карточка на экране и страница по ссылке зовут одинаково
  for (const f of ['inbox.js', 'invite.js', 'member.js']) {
    for (const key of ['invite.title', 'invite.rule', 'invite.join']) assert.ok(src(f).includes(`'${key}'`), `${f}: ${key}`);
  }
  // Связь создаёт только accept() и кнопка страницы — ответ на вопрос её не создаёт
  const makers = ['data.js', 'invite.js', 'public.js', 'send.js', 'ask-in.js'].filter((f) => /anketa\/invite\/\$\{[^}]+\}`, *\{/.test(src(f)));
  assert.deepEqual(makers, []);
});
