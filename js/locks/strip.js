import { h, svg } from '../core/dom.js';
import * as data from './data.js';
import { openKeys } from './keys.js';
import { KEY_ICON } from './look/icons.js';
import { lt } from './texts.js';

/* КЛЮЧИ В КАЛЕНДАРЕ КВЕСТА (владелец 02.12.2026: «за 2 дня пройденных — ключик висит; вверху календаря — у вас есть
   возможность открыть 1, 2, 3 замка; открыл — ключик сгорает и растворяется»; с 28.12.2026 ключ — за каждый рабочий
   день). Полоска сверху экрана «Квест»: ключи значками. Нажал ключ — лист «Твои ключи». Видна сразу, и пока замки
   выключены (тестовый режим, владелец 02.12.2026).
   Стыковка — одна строка в screens/path/path.js. */
export function keyStrip(profile) {
  if (!data.known()) return null;
  const n = data.keys();
  return h('section', { class: 'card lk-strip' },
    h('div', { class: 'lk-strip__head' }, h('p', { class: 'caps lk-strip__title' }, lt('keysTitle', { n }))),
    n
      ? h('div', { class: 'lk-strip__keys' }, ...Array.from({ length: Math.min(n, 12) }, () => h('button', {
        type: 'button', class: 'lk-strip__key', 'aria-label': lt('openWith'), onclick: () => openKeys(profile),
      }, svg(KEY_ICON))))
      : h('p', { class: 'faint lk-strip__none' }, lt('keysNone')),
    n ? h('p', { class: 'faint lk-strip__hint' }, lt('lockedHint')) : null,
    data.on() ? null : h('p', { class: 'faint lk-strip__hint' }, lt('trial')));
}
