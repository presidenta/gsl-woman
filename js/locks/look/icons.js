/* ВИД КЛЮЧЕЙ И ЗАМКОВ — значки (владелец 02.12.2026: «стили, виды замков, ключей — отдельно и легко менялось»).
   Поменять рисунок — только здесь; остальное приложение берёт значки отсюда. Цвет — currentColor (задаёт look.css). */

export const KEY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="7.5" cy="12" r="4.5"/><circle cx="7.5" cy="12" r="1.6"/><path d="M12 12h10M18 12v3.5M21 12v2.5"/></svg>`;

export const LOCK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path class="lk-shackle" d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/></svg>`;

/** Открытый замок — значок у пункта, который уже открыт (или пока замки выключены). */
export const OPEN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.8"/><path d="M12 14.5v2.5"/></svg>`;
