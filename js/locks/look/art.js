import { h } from '../../core/dom.js';
import * as side from '../../side/side.js';
import { LOCKS } from './catalog.js';

/* ЗАМКИ GEMINI (владелец 04.12.2026: «на плашке внутри кабинета — один стандартный аккуратный, а там, где открывается
   с визуальным эффектом, — модные; по дням недели; женские и мужские; чтобы не было разнобоя»). Картинки и план слоёв —
   tools/locks.py (assets/locks/<часть>/, catalog.js). Здесь — только какой замок взять:
     lockImg(state)  — стандартный замок части, 'open' | 'closed' (плашки, строки, карточки, лист ключей);
     keyImg()        — ключ стандартного замка (висит у кружка в шапке);
     weekLock()      — замок дня недели для анимации «ключ в замке» (0 — воскресенье, как Date.getDay()). */

const part = () => (side.get() === 'man' ? 'man' : 'woman');
const dir = () => `assets/locks/${part()}`;

export const lockImg = (state = 'closed', cls = '') =>
  h('img', { class: `lk-img ${cls}`.trim(), src: `${dir()}/icon-${state}.webp`, alt: '', draggable: false, decoding: 'async' });

export const keyImg = (cls = '') =>
  h('img', { class: `lk-keyimg ${cls}`.trim(), src: `${dir()}/key.webp`, alt: '', draggable: false, decoding: 'async' });

/** Замок дня: { src: { shackle, body, key }, ...план слоёв }. */
export function weekLock(day = new Date().getDay()) {
  const list = LOCKS[part()].week;
  const l = list[day % list.length];
  const base = `${dir()}/${l.name}`;
  return { ...l, src: { shackle: `${base}-shackle.webp`, body: `${base}-body.webp`, key: `${base}-key.webp` } };
}
