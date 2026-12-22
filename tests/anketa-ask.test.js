// «Попросить открыть интим» (владелец 22.12.2026): гость анкеты по ссылке просит открыть интим участника; участник
// получает пометку (и пуш) и открывает свои интимные ответы именно этому человеку. Сервер — planner gsl/anketa/routes.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('страница гостя: под замком интима — «Попросить открыть», после просьбы — «Просьба отправлена»', () => {
  const pub = src('js/anketa/public.js');
  assert.match(pub, /\/api\/anketa\/\$\{token\}\/\$\{state\.id\}\/ask-intim/);
  assert.match(pub, /resultView\(result, info\.from\.name, \{ ask: askNode\(\) \}\)/);
  assert.match(pub, /state\.intimAsked = r\.intimAsked === true/);
  const res = src('js/anketa/result.js');
  assert.match(res, /if \(opts\.ask\) parts\.push\(opts\.ask\)/);
});

test('у участника: пометка «просит открыть интим» и кнопка открыть (закрыть) именно этому человеку', () => {
  const scr = src('js/screens/anketa/anketa.js');
  assert.match(scr, /ask: g\.askIntim \? at\('askNote'\) : null/);
  assert.match(scr, /data\.intimFor\(g\.id, open\)/);
  assert.match(src('js/anketa/data.js'), /\/api\/gsl\/anketa\/guests\/\$\{id\}\/intim/);
});

test('тексты просьбы — на трёх языках', async () => {
  const texts = src('js/anketa/texts.js');
  for (const key of ['intimAsk', 'intimAsked', 'askNote', 'intimOpened', 'intimClosed']) {
    assert.equal((texts.match(new RegExp(`\\b${key}: '`, 'g')) || []).length, 3, key);
  }
  // открыть ему / ей — по полу человека, без склонения имени
  for (const key of ['intimOpenFor', 'intimCloseFor']) assert.equal((texts.match(new RegExp(`\\b${key}: \\{ female: '`, 'g')) || []).length, 3, key);
});
