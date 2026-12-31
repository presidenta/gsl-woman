// Кнопка «Сохранить» у данных рождения (js/anketa/save-button.js, владелец 27.12.2026: «непонятно, что сохранено»):
// после нажатия — «Сохранено», правка возвращает «Сохранить», недописанная дата и пустые поля сохранёнными не называются.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/* Замена страницы: только то, что трогает кнопка */
class El {
  constructor(tag) {
    this.tag = tag; this.kids = []; this.on = {}; this.attrs = {}; this.hidden = false; this.focused = 0;
    const set = new Set();
    this.classList = { add: (c) => set.add(c), contains: (c) => set.has(c), toggle: (c, on) => (on ? set.add(c) : set.delete(c)) };
  }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(k, f) { this.on[k] = f; }
  append(...x) { this.kids.push(...x); }
  replaceChildren(...x) { this.kids = [...x]; }
  get textContent() { return this.kids.map((k) => (typeof k === 'string' ? k : k.textContent || '')).join(''); }
  set textContent(v) { this.kids = v ? [String(v)] : []; }
  focus() { this.focused += 1; }
}
const real = { document: globalThis.document, Node: globalThis.Node };
let saveButton;
let at;
before(async () => {
  globalThis.Node = El;
  globalThis.document = { createElement: (t) => new El(t), createTextNode: (s) => String(s) };
  ({ saveButton } = await import('../js/anketa/save-button.js'));
  ({ at } = await import('../js/anketa/texts.js'));
});
after(() => Object.assign(globalThis, real));

function make({ typed = '', iso = '', empty = false, reached = true } = {}) {
  const s = { typed: new El('input'), saves: 0, empty, reached };
  s.typed.value = typed;
  s.date = { value: iso, querySelector: () => s.typed };
  s.b = saveButton({ save: async () => { s.saves += 1; return s.reached; }, body: () => ({ querySelector: () => s.date }), isEmpty: () => s.empty });
  [s.btn, s.note] = s.b.nodes;
  s.press = () => s.btn.on.click();
  return s;
}

test('нажали — на кнопке «Сохранено»; правка возвращает «Сохранить»', async () => {
  const s = make({ typed: '01.07.1986', iso: '1986-07-01' });
  assert.equal(s.btn.textContent, at('saveBtn'));
  await s.press();
  assert.equal(s.btn.textContent, at('saved'));
  assert.equal(s.btn.classList.contains('is-saved'), true);
  assert.equal(s.note.hidden, true);
  assert.equal(s.saves, 1);
  s.b.typing();
  assert.equal(s.btn.textContent, at('saveBtn'));
  assert.equal(s.btn.classList.contains('is-saved'), false);
});

test('дата введена не до конца — не «Сохранено», а подсказка', async () => {
  const s = make({ typed: '01.07.' });
  await s.press();
  assert.equal(s.btn.textContent, at('saveBtn'));
  assert.equal(s.note.textContent, at('saveBadDate'));
  assert.equal(s.typed.focused, 1);
  assert.equal(s.saves, 0);
});

test('пусто — подсказка; стёрли бывшее — это правка, она сохраняется', async () => {
  const s = make({ empty: true });
  await s.press();
  assert.equal(s.note.textContent, at('saveEmpty'));
  assert.equal(s.saves, 0);
  s.b.reset();
  await s.press();
  assert.equal(s.saves, 1);
  assert.equal(s.btn.textContent, at('saved'));
});

test('до сервера не дошло — сказано, что сохранено на телефоне', async () => {
  const s = make({ typed: '01.07.1986', iso: '1986-07-01', reached: false });
  await s.press();
  assert.equal(s.note.textContent, at('savedLocal'));
  assert.equal(s.note.hidden, false);
});

test('одна кнопка на все места: настройки, «Моя анкета», страница гостя', () => {
  const src = (f) => readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8');
  assert.match(src('anketa/form.js'), /saveButton\(/);
  assert.match(src('screens/settings/settings.js'), /save: anketaData\.saveNow/);
  assert.match(src('share/screen.js'), /save: anketaData\.saveNow/);
  assert.doesNotMatch(src('anketa/public.js'), /alert\(at\('saved'\)\)/);
});
