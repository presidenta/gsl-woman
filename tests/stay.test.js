import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, isApple } from '../js/stay/stay.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)';

/** Браузер: перед приложением в истории — кабинет. */
function browser(userAgent, state = null) {
  const list = ['кабинет', { state }];
  let at = 1;
  const pops = [];
  const taps = [];
  const set = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  set('navigator', { userAgent, maxTouchPoints: 5 });
  set('addEventListener', (type, fn) => { if (type === 'popstate') pops.push(fn); if (type === 'click') taps.push(fn); });
  set('history', {
    get state() { return list[at].state; },
    pushState(s) { list.splice(at + 1); list.push({ state: s }); at += 1; },
    replaceState(s) { list[at] = { state: s }; },
  });
  return { tap() { for (const f of taps) f(); }, back() { at -= 1; if (list[at] !== 'кабинет') for (const f of pops) f({ state: list[at].state }); }, open: () => globalThis.history.pushState(null), inApp: () => list[at] !== 'кабинет', size: () => list.length };
}

test('iPhone: сколько ни веди пальцем «назад» — остаёмся в приложении', () => {
  const b = browser(IPHONE);
  start();
  b.open(); b.open();
  for (let i = 0; i < 12; i += 1) { b.back(); assert.ok(b.inApp(), `вылетели на ${i + 1}-м движении`); }
});

test('перезагрузка не копит лишних шагов', () => {
  const b = browser(IPHONE, { stay: 'top' });
  start();
  assert.equal(b.size(), 2);
});

test('Android: после касания «назад» не выкидывает', () => {
  const b = browser('Mozilla/5.0 (Linux; Android 14)');
  start();
  for (let i = 0; i < 5; i += 1) { b.tap(); b.back(); assert.ok(b.inApp()); }
  b.tap(); b.open(); b.back(); b.back();
  assert.ok(b.inApp(), 'вылетели из раздела');
});

test('Компьютер: «назад» как обычно', () => {
  const b = browser('Mozilla/5.0 (Windows NT 10.0)');
  start();
  b.tap();
  b.back();
  assert.equal(b.inApp(), false);
  assert.equal(isApple({ userAgent: 'Mozilla/5.0 (Macintosh)', maxTouchPoints: 0 }), false);
  assert.equal(isApple({ userAgent: 'Mozilla/5.0 (Macintosh)', maxTouchPoints: 5 }), true);
});
