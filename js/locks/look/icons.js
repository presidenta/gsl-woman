/* ВИД КЛЮЧЕЙ И ЗАМКОВ — значки (владелец 02.12.2026: «стили, виды замков, ключей — отдельно и легко менялось»).
   Поменять рисунок — только здесь; остальное приложение берёт значки отсюда. Цвет — currentColor (задаёт look.css).

   Замок — сердце, «замок любви» (владелец 04.12.2026: «найди красивый замок… лакшери»): сердце — цветная эмаль
   (currentColor: открыт — зелёный, закрыт — красный), дужка и ободок — золото (класс lk-gold), блик и замочная
   скважина. Открытый — дужка поднята. */

export const KEY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="7.5" cy="12" r="4.5"/><circle cx="7.5" cy="12" r="1.6"/><path d="M12 12h10M18 12v3.5M21 12v2.5"/></svg>`;

const HEART = 'M12 22.6c-6.9-4.2-9.4-7.9-9.4-10.9 0-2.8 2.1-4.7 4.6-4.7 2 0 3.7 1.1 4.8 2.7 1.1-1.6 2.8-2.7 4.8-2.7 2.5 0 4.6 1.9 4.6 4.7 0 3-2.5 6.7-9.4 10.9Z';
const BODY = `<path class="lk-gold" d="${HEART}" fill="currentColor" stroke-width="1"/>
  <path class="lk-shine" d="M5.4 11.3c.25-1.1 1.1-1.9 2.2-2.1" fill="none" stroke-width="1.1" stroke-linecap="round"/>
  <path class="lk-hole" d="M12 12.6a1.8 1.8 0 0 1 1 3.3l.5 2.3h-3l.5-2.3a1.8 1.8 0 0 1 1-3.3Z"/>`;

export const LOCK_ICON = `<svg viewBox="0 0 24 24">
  <path class="lk-shackle lk-gold" d="M8.2 8.4V6.4a3.8 3.8 0 0 1 7.6 0v2" fill="none" stroke-width="2" stroke-linecap="round"/>${BODY}</svg>`;

/** Открытый замок — значок у пункта, который уже открыт (или пока замки выключены): дужка поднята. */
export const OPEN_ICON = `<svg viewBox="0 0 24 24">
  <path class="lk-gold" d="M8.2 8.4V5.6a3.8 3.8 0 0 1 7.3-1.5" fill="none" stroke-width="2" stroke-linecap="round"/>${BODY}</svg>`;
