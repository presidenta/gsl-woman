import { h, svg } from '../core/dom.js';
import * as data from './data.js';
import { openWithKey } from './keys.js';
import { LOCK_ICON } from './look/icons.js';
import { lt } from './texts.js';

/* ЗАМОК НА ПУНКТЕ РАЗДЕЛА (README.md). Стыковка в разделе — одна строка:
     gate('charts.pyth', () => fold(…))
   Открыт (или замки выключены) — пункт как был; закрыт — вместо него карточка с замком: название и «Открыть ключом».
   make — функция: закрытое даже не строится. title — подпись, если в списке сервера её нет. */
export function gate(id, make, title = '') {
  if (data.isOpen(id)) return make();
  const name = data.titleOf(id) || title;
  const keys = data.keys();
  return h('div', { class: 'lk-locked', dataset: { lock: id } },
    svg(LOCK_ICON, 'lk-locked__icon'),
    h('div', { class: 'lk-locked__text' },
      h('p', { class: 'lk-locked__title' }, name),
      h('p', { class: 'lk-locked__hint' }, keys ? lt('keysTitle', { n: keys }) : lt('lockedHint'))),
    keys ? h('button', { type: 'button', class: 'btn btn--gold btn--small', onclick: () => openWithKey(id) }, lt('openWith')) : null);
}
