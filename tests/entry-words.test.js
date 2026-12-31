// Слова-плашки в записи дня (js/entry-words/, 318) и кубки приоритета на «Сегодня» (js/ui/fold.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { groups, HINT, LANGS } from '../js/entry-words/words.js';

const src = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('слова: у обеих частей на трёх языках одинаковое устройство, без повторов и без точек и запятых в словах', () => {
  for (const side of ['woman', 'man']) {
    for (const field of ['reaction', 'worked']) {
      const sizes = LANGS.map((l) => groups(side, l, field).map((g) => g.words.length).join(','));
      assert.equal(new Set(sizes).size, 1, `${side}/${field}: ${sizes}`);
      for (const l of LANGS) {
        for (const g of groups(side, l, field)) {
          assert.equal(new Set(g.words).size, g.words.length, `${side}/${l}/${g.label}`);
          for (const w of g.words) assert.doesNotMatch(w, /[.,:\n]/, w); // фраза режется по «, » и «.»
        }
      }
    }
  }
  assert.deepEqual(groups('woman', 'ru', 'call'), []);
  for (const l of LANGS) assert.ok(HINT[l]);
});

test('слова владельца (08.12.2026): номер телефона, низ живота, злость — у женщины и у мужчины', () => {
  const all = (side, field) => groups(side, 'ru', field).flatMap((g) => g.words);
  assert.ok(all('woman', 'reaction').includes('попросил номер телефона'));
  assert.ok(all('man', 'reaction').includes('дала номер телефона'));
  assert.ok(all('woman', 'worked').includes('тепло внизу живота'));
  assert.ok(all('man', 'worked').includes('жар внизу живота'));
  for (const side of ['woman', 'man']) for (const f of ['злость', 'обида', 'ревность']) assert.ok(all(side, 'worked').includes(f), `${side}: ${f}`);
  // Реакция — наблюдение, а не оценка (красная линия)
  for (const side of ['woman', 'man']) for (const bad of ['молодец', 'умница', 'хороший']) assert.ok(!all(side, 'reaction').some((w) => w.includes(bad)));
});

test('форма записи ставит слова над полями задания, но не у созвона', () => {
  const sheet = src('../js/screens/entry/entry-sheet.js');
  assert.match(sheet, /if \(!isCall\) attachWords\(key, f\.control, key === must\)/);
  assert.match(src('../styles/app.css'), /js\/entry-words\/entry-words\.css/);
});

test('кубки 1–2–3: Квест дня — золото, Я-сообщение — серебро, Пять языков любви — бронза; без мигания', () => {
  assert.match(src('../js/screens/today/today.js'), /title: t\('today\.taskLabel'\),\n\s+rank: 1/);
  assert.match(src('../js/imsg/imsg-card.js'), /rank: 2/);
  assert.match(src('../js/love/cards.js'), /rank: 3/);
  const css = src('../styles/components/fold.css');
  const cupCss = css.slice(css.indexOf('КУБОК ПРИОРИТЕТА'));
  assert.doesNotMatch(cupCss, /animation|@keyframes/);
  assert.doesNotMatch(cupCss, /is-done[^{]*fold__(cup|name)/); // после выполнения не гаснет
});

test('319: кубок с цифрой — в кружке вместо значка, в названии «1 · НАЗВАНИЕ»; «В поиске» — под «Отношениями»', () => {
  const fold = src('../js/ui/fold.js');
  assert.match(fold, /rank \? cup\(rank\) : svg\(icon, 'fold__icon'\)/);
  assert.match(fold, /rank \? h\('span', \{ class: 'fold__name' \}, title\) : title/); // 320: цифры в названии нет
  assert.doesNotMatch(fold, /fold__rank/);
  const today = src('../js/screens/today/today.js');
  assert.ok(today.indexOf('meetLink(plan, ctx),') > today.indexOf("repeatCard(plan) },"), '«В поиске» — после раздела «Отношения»');
  assert.equal(today.split('meetLink(plan, ctx),').length, 2); // ровно одна карточка
});

test('320: «Мы» — два сердца вместо двух колец везде; нижняя карточка — «Мои достижения»', () => {
  assert.doesNotMatch(src('../js/ui/icons.js'), /rings:/);
  for (const f of ['../js/screens/today/today.js', '../js/circles/today-card.js', '../js/screens/us/us.js']) assert.match(src(f), /icons\.hearts/, f);
  assert.match(src('../js/texts/woman/ua.js'), /achievements: 'Мої досягнення'/);
  assert.match(src('../js/texts/woman/ua.js'), /achievementsLead: 'Скарбничка успіхів за сьогодні: \{n\}'/);
});

test('323: кнопка «Мы» в шапке — крупное «сердце + сердце», только там; на плашках — «сердце в сердце»', () => {
  assert.match(src('../js/main.js'), /class: 'icon-btn us-btn'[^\n]*svg\(icons\.heartPlusHeart\)/);
  assert.match(src('../js/circles/circles.css'), /\.icon-btn\.us-btn svg \{\s*width: 34px;/);
  const users = ['../js/screens/today/today.js', '../js/screens/us/us.js', '../js/circles/today-card.js'];
  for (const f of users) assert.doesNotMatch(src(f), /heartPlusHeart/, f);
});

test('329: кубок 1 — у дела дня в любой рабочий день; кубки 1–2–3 подряд, остальное после', () => {
  const today = src('../js/screens/today/today.js');
  assert.match(today, /title: t\('kinds\.flow'\),\n\s+rank: 1/);
  assert.match(today, /title: t\('kinds\.call'\),\n\s+rank: 1/);
  const at = (s) => { const i = today.indexOf(s); assert.ok(i > 0, s); return i; };
  assert.ok(at('      main,\n') < at("relFirst('imsg'"), 'за делом дня — Я-сообщение');
  assert.ok(at("relFirst('imsg'") < at("relFirst('love'"), 'потом — языки любви');
  assert.ok(at("relFirst('love'") < at('streetCard(ctx, plan),'), 'уличное, секретное и прочее — после трёх кубков');
  assert.ok(at("relFirst('love'") < at('secretCard(ctx),'));
  assert.doesNotMatch(today, /\{ id: 'imsg', build/, 'в разделе «Отношения» Я-сообщения больше нет');
  assert.doesNotMatch(today, /\{ id: 'love', build/);
});

test('332: в семье «Дело» → «Миссия» (владелец: «дело звучит банально и грубо»), на трёх языках', () => {
  const files = { ru: '../js/kids/texts.js', ua: '../js/kids/texts-ua.js', en: '../js/kids/texts-en.js' };
  const want = { ru: ["quick: '＋ Миссия'", "deeds: 'Миссии'", "from: 'Миссия от: {name}'"], ua: ["quick: '＋ Місія'", "deeds: 'Місії'"], en: ["quick: '＋ Mission'", "deeds: 'Missions'"] };
  for (const [l, f] of Object.entries(files)) {
    const s = src(f);
    for (const w of want[l]) assert.ok(s.includes(w), `${l}: ${w}`);
    assert.doesNotMatch(s, /'＋ (Дело|Справа|Job)'/);
  }
});

test('415: день 30 — зачёт по чувствам: «Выполнила», «Что я чувствовала» вместо реакции; другим дням поле feel не досталось', () => {
  const sheet = src('../js/screens/entry/entry-sheet.js');
  assert.match(sheet, /const must = isCall \? null : feel \? 'worked' : 'reaction'/);
  const today = src('../js/screens/today/today.js');
  assert.match(today, /task\.feel \? \[feelMark\(ctx, plan\)\] : \[/);
  // Все места, откуда открывается запись задания, знают про feel: иначе «Наверстать» снова просило бы реакцию
  for (const f of ['today/today', 'journal/journal', 'week/week']) {
    const calls = src(`../js/screens/${f}.js`).match(/openEntry\(\{[^)]*task\?\.levels[^)]*\}\)/g) || [];
    assert.ok(calls.length && calls.every((c) => /feel:/.test(c)), f);
  }
  // Чувства — словами-плашками: одного нажатия хватает
  for (const l of LANGS) assert.ok(groups('woman', l, 'worked')[0].words.length > 5);
});
