/* ВИД УСТРОЙСТВА для сервера: напоминание — одно на устройство, а не в каждый браузер, где открывали GSL
   (владелец 16.12.2026: «одно напоминание, одно уведомление»; сервер: planner server/src/gsl/reminders/). */

/** computer | android | iphone | ipad. iPad называет себя компьютером Mac — выдаёт его касание. */
export function deviceKind(nav = navigator) {
  const ua = nav.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPod/i.test(ua)) return 'iphone';
  if (/iPad/i.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)) return 'ipad';
  return 'computer';
}
