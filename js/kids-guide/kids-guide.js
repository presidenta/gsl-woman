import { h, svg } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import * as help from '../help/help.js';
import { itemPlate } from '../screens/help/help.js';
import { KIDS_HEART_HREF } from '../books/kids-heart/index.js';

/* «ДЕТИ: КАК ГОВОРИТЬ И КАК БЫТЬ РЯДОМ» — плашка «Артефактов» (владелец 01.12.2026: «отдельную плашку общения с
   детьми и подход к детям, вся психология по поводу детей… чтобы это долго не искали родители»).
   Сверху — ссылки на всё детское, что уже есть: книга «Пять путей к сердцу ребёнка», детский кабинет (практики),
   «Скорая помощь» (детские разделы), карты рождения детей. Ниже — слова автора метода о детях (сервер: пункт
   «Помощи» kids, gsl/k4-k6/kids*.js). В «Тайном архиве» этот пункт не повторяется (screens/archive/). */

const T = {
  ru: { book: '«Пять путей к сердцу ребёнка» — книга', cabinet: 'Детский кабинет — практики с ребёнком', sos: '«Скорая помощь» — когда ребёнок злится и срывается', charts: 'Карты рождения — и для детей' },
  ua: { book: '«П’ять шляхів до серця дитини» — книжка', cabinet: 'Дитячий кабінет — практики з дитиною', sos: '«Швидка допомога» — коли дитина злиться й зривається', charts: 'Карти народження — і для дітей' },
  en: { book: '“The Five Love Languages of Children” — the book', cabinet: 'Kids’ cabinet — practices with your child', sos: '“First aid” — when a child is angry and breaks down', charts: 'Birth charts — for children too' },
};
const tx = (k) => (T[getLang()] || T.ru)[k];

const LINKS = [
  { key: 'book', href: KIDS_HEART_HREF, icon: 'journal' },
  { key: 'cabinet', href: '#/us?family=kids', icon: 'heart' },
  { key: 'sos', href: '#/sos', icon: 'medic' },
  { key: 'charts', href: '#/charts', icon: 'natal' },
];

// Ссылка — тот же вид, что «Пять языков любви» в «Анкетах»: строка папки со стрелкой
const link = ({ key, href, icon }) => h('a', { class: 'help__folder surveys__link', href },
  h('span', { class: 'help__folder-summary' }, svg(icons[icon], 'help__chevron'), h('span', { class: 'help__folder-title' }, tx(key)), svg(icons.chevronRight, 'surveys__arrow')));

/** Плашка для «Артефактов»; пункта ещё нет (программа не пришла) — null. */
export function kidsPlate(ctx) {
  const item = help.content(ctx.lang)?.items.find((i) => i.key === 'kids');
  return item ? itemPlate(item, ctx, null, { before: LINKS.map(link), extraCount: LINKS.length }) : null;
}
