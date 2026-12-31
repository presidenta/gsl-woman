/* ЧЕЛОВЕК ЗАНЯТ ЭКРАНОМ (владелец 04.12.2026: «сайт дёргается, не работает скролл… язык сбивался… кнопки с большим
   опозданием»). Новое с сервера не должно менять экран в тот момент, когда человек печатает в поле, выбирает в
   списке, держит палец или кнопку мыши, листает (секунду после последней прокрутки) или выделяет текст. Отпустил —
   экран обновится один раз. Правило общее: его спрашивают и перерисовка экрана (main.js), и живые блоки (ui/live.js).

   Модуль сам подписывается на события страницы при первом подключении; в тестах (нет window) — всегда «свободен». */

let pointerDown = false;
let lastScrollAt = 0;
let wired = false;

function wire() {
  if (wired || typeof addEventListener !== 'function') return;
  wired = true;
  addEventListener('pointerdown', () => { pointerDown = true; }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { pointerDown = false; }, true);
  for (const ev of ['scroll', 'wheel', 'touchmove']) addEventListener(ev, () => { lastScrollAt = Date.now(); }, { capture: true, passive: true });
}
wire();

/** Печатает в поле (кроме поля чата — там новое сообщение видно сразу), держит палец, листает или выделяет текст. */
export function busy() {
  const a = globalThis.document?.activeElement;
  if (a && a !== document.body && a.matches('input, textarea, select, [contenteditable="true"]') && !a.closest('[data-live]')) return true;
  if (pointerDown || Date.now() - lastScrollAt < 1000) return true;
  const sel = globalThis.getSelection?.();
  return !!(sel && !sel.isCollapsed && String(sel).trim());
}
