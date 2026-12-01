import { h, svg } from '../core/dom.js';
import * as data from './data.js';
import { openWithKey } from './keys.js';
import { LOCK_ICON, OPEN_ICON } from './look/icons.js';
import { lt } from './texts.js';

/* ЗАМОК НА ПУНКТЕ РАЗДЕЛА (README.md). Стыковка в разделе — одна строка:
     gate('charts.pyth', () => fold(…))
   Открыт (или замки выключены) — пункт как был; закрыт — вместо него карточка с замком: название и «Открыть ключом».
   make — функция: закрытое даже не строится. title — подпись, если в списке сервера её нет.
   Открытый пункт помечен открытым замком у названия (владелец 02.12.2026: «замки визуально уже должны стоять — просто
   открытые»): видно, что здесь замок и он открыт. */
export function gate(id, make, title = '') {
  if (data.isOpen(id)) return markOpen(make());
  const name = data.titleOf(id) || title;
  const keys = data.keys();
  return h('div', { class: 'lk-locked', dataset: { lock: id } },
    svg(LOCK_ICON, 'lk-locked__icon'),
    h('div', { class: 'lk-locked__text' },
      h('p', { class: 'lk-locked__title' }, name),
      h('p', { class: 'lk-locked__hint' }, keys ? lt('keysTitle', { n: keys }) : lt('lockedHint'))),
    keys ? h('button', { type: 'button', class: 'btn btn--gold btn--small', onclick: () => openWithKey(id) }, lt('openWith')) : null);
}

/** Открытый замок — у названия пункта (первое название внутри: плашка, папка, карточка); названия нет — в начало. */
function markOpen(node) {
  if (!node || typeof node.querySelector !== 'function') return node;
  const title = node.querySelector('.plate__title, .help__folder-title, .card__title');
  const mark = svg(OPEN_ICON, 'lk-open');
  mark.setAttribute('title', lt('openMark'));
  if (title) title.append(mark);
  else node.prepend(mark);
  return node;
}
