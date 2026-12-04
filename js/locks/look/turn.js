import { h } from '../../core/dom.js';
import { nextLock } from './art.js';

/* АНИМАЦИЯ «КЛЮЧ В ЗАМКЕ» (вид — look.css, .lk-turn). Владелец 04.12.2026: «ключ должен вставляться прямо в скважину;
   модные замки — там, где открывается с визуальным эффектом; каждый раз замок другой». Следующий модный замок по
   кругу (art.js nextLock):
   слои — дужка под корпусом; свой ключ из того же набора, стоймя. Ключ опускается точно над скважиной и уходит в неё
   (всё ниже середины скважины срезано), поворачивается вокруг стержня, дужка выпрыгивает вверх, красное свечение
   становится зелёной (тонкая неоновая обводка, без размытия), всё растворяется. Размеры — из плана слоёв (catalog.js), в точках холста × масштаб. */

const WIDTH = 170; // ширина замка на экране, точек

export function playTurn() {
  const l = nextLock();
  const s = WIDTH / l.w;
  const k = l.keyhole || { x: l.w / 2, y0: l.h * 0.6, y1: l.h * 0.75 };
  const clipY = k.y0 + 0.45 * (k.y1 - k.y0); // ниже — «внутри» скважины
  const room = l.key.h; // место над замком, откуда опускается ключ
  const finalTop = room + clipY + 0.3 * l.key.h - l.key.h; // бородка (нижние 30 %) — в скважине
  const px = (v) => `${(v * s).toFixed(1)}px`;
  const scene = h('div', { class: 'lk-scene' },
    h('img', { class: 'lk-scene__shackle', src: l.src.shackle, alt: '' }),
    h('img', { class: 'lk-scene__body', src: l.src.body, alt: '' }),
    h('div', { class: 'lk-scene__clip' }, h('img', { class: 'lk-scene__key', src: l.src.key, alt: '' })));
  const vars = {
    '--w': px(l.w), '--h': px(l.h), '--lift': px(l.dy),
    '--clip-top': px(-room), '--clip-h': px(room + clipY),
    '--kw': px(l.key.w), '--kh': px(l.key.h), '--kx': px(k.x - l.key.axis), '--ky': px(finalTop),
    '--ax': px(l.key.axis), '--rise': px(l.key.h * 0.6),
  };
  for (const [name, value] of Object.entries(vars)) scene.style.setProperty(name, value);
  const node = h('div', { class: 'lk-turn', 'aria-hidden': 'true' }, scene);
  document.body.append(node);
  setTimeout(() => navigator.vibrate?.([30, 40, 90]), 1000); // щелчок — в миг поворота
  setTimeout(() => node.remove(), 2900);
}
