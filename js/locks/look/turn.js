import { h, svg } from '../../core/dom.js';
import { KEY_ICON, LOCK_ICON } from './icons.js';

/* АНИМАЦИЯ «КЛЮЧ В ЗАМКЕ» (вид — look.css, .lk-turn). Ключ въезжает, поворачивается, дужка поднимается, всё
   растворяется. Поменять анимацию — только здесь и в look.css. */
export function playTurn() {
  const node = h('div', { class: 'lk-turn', 'aria-hidden': 'true' },
    h('div', { class: 'lk-turn__box' }, svg(LOCK_ICON, 'lk-turn__lock'), svg(KEY_ICON, 'lk-turn__key')));
  document.body.append(node);
  navigator.vibrate?.([40, 60, 120]);
  setTimeout(() => node.remove(), 2000);
}
