import * as data from './data.js';

/* ЧТО РЕКОМЕНДОВАТЬ (владелец 02.12.2026: «рекомендуем к открытию… но вы можете выбрать любой раздел»). Для тех, кто
   «В поиске» (профиль single), — сначала «Первое свидание» и вопросы; остальным — по порядку разделов. Подсказка по
   теме недели — следующим шагом (неделя про деньги → «Деньги и роли в паре»). */

const FIRST = { single: ['meet', 'questions'], dating: ['meet', 'questions'] };

/** До трёх закрытых замков для подсказки. */
export function recommended(profile) {
  const closed = data.catalog().filter((l) => !data.isOpen(l.id));
  const order = FIRST[profile] || [];
  const ranked = [...closed].sort((a, b) => rank(a.section, order) - rank(b.section, order));
  return ranked.slice(0, 3);
}

const rank = (section, order) => (order.includes(section) ? order.indexOf(section) : order.length);
