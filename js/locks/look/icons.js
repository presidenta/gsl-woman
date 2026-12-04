/* ВИД КЛЮЧЕЙ И ЗАМКОВ — значки (владелец 02.12.2026: «стили, виды замков, ключей — отдельно и легко менялось»).
   Поменять рисунок — только здесь; остальное приложение берёт значки отсюда. Цвет — currentColor (задаёт look.css).

   Замок — сердце, «замок любви» (владелец 04.12.2026: «найди красивый замок… лакшери»): сердце — цветная эмаль
   (currentColor: открыт — зелёный, закрыт — красный), дужка и ободок — золото (класс lk-gold), блик и замочная
   скважина. Открытый — дужка поднята.
   04.12.2026 (владелец: «ушко чуть большего размера, чтобы было видно, закрыто или открыто»): дужка крупнее и толще,
   сердце чуть меньше и ниже; открытая дужка поднята и откинута вправо. */

export const KEY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="7.5" cy="12" r="4.5"/><circle cx="7.5" cy="12" r="1.6"/><path d="M12 12h10M18 12v3.5M21 12v2.5"/></svg>`;

const HEART = 'M12 23.2c-5.9-3.6-8-6.6-8-9.1 0-2.3 1.7-3.9 3.8-3.9 1.7 0 3.2.9 4.2 2.3 1-1.4 2.5-2.3 4.2-2.3 2.1 0 3.8 1.6 3.8 3.9 0 2.5-2.1 5.5-8 9.1Z';
const BODY = `<path class="lk-gold" d="${HEART}" fill="currentColor" stroke-width="1"/>
  <path class="lk-shine" d="M6 13.4c.2-.9.9-1.6 1.8-1.75" fill="none" stroke-width="1" stroke-linecap="round"/>
  <path class="lk-hole" d="M12 14.4a1.5 1.5 0 0 1 .85 2.75l.4 1.95h-2.5l.4-1.95A1.5 1.5 0 0 1 12 14.4Z"/>`;

export const LOCK_ICON = `<svg viewBox="0 0 24 24">
  <path class="lk-shackle lk-gold" d="M7.3 11.2V6.3a4.7 4.7 0 0 1 9.4 0v4.9" fill="none" stroke-width="2.6" stroke-linecap="round"/>${BODY}</svg>`;

/** Открытый замок — значок у пункта, который уже открыт (или пока замки выключены): дужка поднята. */
export const OPEN_ICON = `<svg viewBox="0 0 24 24">
  <path class="lk-gold" d="M7.3 11.2V6.1a4.7 4.7 0 0 1 9.3-.9" fill="none" stroke-width="2.6" stroke-linecap="round"/>${BODY}</svg>`;
