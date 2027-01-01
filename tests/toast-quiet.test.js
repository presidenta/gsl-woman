// Экран с обязательным вопросом: уведомления ждут ответа и показываются после него (01.01.2027)
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('уведомление не закрывает вопрос об отношениях', async () => {
  let question = true; const shown = [];
  const node = () => ({ classList: { add() {}, remove() {} }, addEventListener() {}, append(...x) { shown.push(...x); }, setAttribute() {}, remove() {}, isConnected: true, style: {}, dataset: {} });
  globalThis.document = { querySelector: () => (question ? {} : null), createElement: node, createTextNode: (x) => x, body: node() };
  globalThis.Node = class {};
  globalThis.requestAnimationFrame = () => 0;
  const { toast, flushToasts } = await import('../js/ui/toast.js');
  toast({ title: 'Утро', ms: 1 }); toast({ title: 'Обновление готово', ms: 1 }); flushToasts();
  assert.equal(shown.length, 0);
  question = false; flushToasts();
  assert.ok(shown.length >= 2);
});
