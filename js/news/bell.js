/* КОЛОКОЛЬЧИК НОВОСТЕЙ — рисунки. Владелец 04.12.2026: «в спокойном состоянии — только контур, внутри пустота
   чёрная; появилась новость или сообщение в чате — красный, залитый и шевелится». Цвет — currentColor (news.css):
   спокойный — золото части, новое — красный. Поменять рисунок — только здесь. */
const BELL = 'M12 2.4a1.6 1.6 0 0 1 1.6 1.6v.7A6.6 6.6 0 0 1 18.6 11v4.1l1.9 2.6a.9.9 0 0 1-.7 1.4H4.2a.9.9 0 0 1-.7-1.4l1.9-2.6V11a6.6 6.6 0 0 1 5-6.3V4a1.6 1.6 0 0 1 1.6-1.6Z';
const CLAPPER = 'M9.4 20.3h5.2a2.6 2.6 0 0 1-5.2 0Z';

/** Есть новое: залит цветом (красным), тёмная кайма — читается на любом фоне. */
export const BELL_ICON = `<svg viewBox="0 0 24 24" stroke="#1a0f14" stroke-width="1.1" stroke-linejoin="round" paint-order="stroke">
  <path fill="currentColor" d="${BELL}"/><path fill="currentColor" d="${CLAPPER}"/></svg>`;

/** Спокойно: золотой контур, внутри — тёмная пустота. */
export const BELL_QUIET_ICON = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
  <path fill="#1a0f14" d="${BELL}"/><path fill="#1a0f14" d="${CLAPPER}"/></svg>`;
