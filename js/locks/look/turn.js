import { h, svg } from '../../core/dom.js';
import { TURN_SCENE } from './icons.js';

/* АНИМАЦИЯ «КЛЮЧ В ЗАМКЕ» (вид — look.css, .lk-turn; рисунок — icons.js TURN_SCENE). Владелец 04.12.2026: «ключ в
   скважину не вставляется; сделай по-человечески; ключ другого цвета». Тёмный ключ опускается бородкой в замочную
   скважину и уходит в неё, поворачивается, дужка поднимается, красное сердце становится зелёным, всё растворяется.
   Поменять — только здесь, в icons.js и look.css. */
export function playTurn() {
  const node = h('div', { class: 'lk-turn', 'aria-hidden': 'true' }, svg(TURN_SCENE, 'lk-turn__box'));
  document.body.append(node);
  setTimeout(() => navigator.vibrate?.([30, 40, 90]), 900); // щелчок — в миг поворота
  setTimeout(() => node.remove(), 2700);
}
