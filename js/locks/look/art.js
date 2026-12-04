import { h } from '../../core/dom.js';
import * as side from '../../side/side.js';
import { LOCKS } from './catalog.js';

/* ЗАМКИ GEMINI (владелец 04.12.2026: «на плашке внутри кабинета — один стандартный аккуратный, а там, где открывается
   с визуальным эффектом, — модные; чтобы не было разнобоя»; «каждый раз замок другой: два-три ключа — два-три разных
   замка»). Картинки и план слоёв — tools/locks.py (assets/locks/<часть>/, catalog.js). Здесь — только какой замок взять:
     lockImg(state)  — стандартный замок части, 'open' | 'closed' (плашки, строки, карточки, лист ключей);
     keyImg()        — ключ у кружка в шапке;
     peekLock(k)     — модный замок, который откроется k-м по счёту (0 — следующий); nextLock() — взять его и сдвинуть
                       круг: каждое открытие — следующий замок набора, по кругу (счёт хранится на устройстве). */

const part = () => (side.get() === 'man' ? 'man' : 'woman');
const dir = () => `assets/locks/${part()}`;
const TURN_KEY = 'gsl-woman:lock-turn';

export const lockImg = (state = 'closed', cls = '') =>
  h('img', { class: `lk-img ${cls}`.trim(), src: `${dir()}/icon-${state}.webp`, alt: '', draggable: false, decoding: 'async' });

export const keyImg = (cls = '') =>
  h('img', { class: `lk-keyimg ${cls}`.trim(), src: `${dir()}/key.webp`, alt: '', draggable: false, decoding: 'async' });

function turn() {
  try { return Number.parseInt(localStorage.getItem(TURN_KEY) || '0', 10) || 0; } catch { return 0; }
}

/** Модный замок, k-й по счёту от следующего: { src: { shackle, body, key }, ...план слоёв }. */
export function peekLock(k = 0) {
  const list = LOCKS[part()].fancy;
  const l = list[(turn() + k) % list.length];
  const base = `${dir()}/${l.name}`;
  return { ...l, src: { shackle: `${base}-shackle.webp`, body: `${base}-body.webp`, key: `${base}-key.webp` } };
}

/** Следующий модный замок для анимации; круг сдвигается — в следующий раз будет другой. */
export function nextLock() {
  const l = peekLock(0);
  try { localStorage.setItem(TURN_KEY, String(turn() + 1)); } catch { /* приватное окно — замок тот же */ }
  return l;
}
