import { h, svg } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import { icons } from '../ui/icons.js';
import * as help from '../help/help.js';
import { itemPlate } from '../screens/help/help.js';
import { gate } from '../locks/gate.js'; // замки (js/locks/, 02.12.2026)
import { bookItem } from '../library/books.js'; // книга о детях — с сервера (js/library/)
import { laterText } from '../later/view.js';
import * as side from '../side/side.js';

/* «ДЕТИ: КАК ГОВОРИТЬ И КАК БЫТЬ РЯДОМ» — плашка «Артефактов» (владелец 01.12.2026: «отдельную плашку общения с
   детьми и подход к детям, вся психология по поводу детей… чтобы это долго не искали родители»).
   Сверху — книга «Пять путей к сердцу ребёнка» целиком (с 274 — только здесь, в «Тайном архиве» её нет: «чтобы не
   лежали в двух разных местах») и ссылки: детский кабинет (практики), «Скорая помощь» (детские разделы), карты рождения. Ниже — слова автора метода о детях (сервер: пункт
   «Помощи» kids, gsl/k4-k6/kids*.js). В «Тайном архиве» этот пункт не повторяется (screens/archive/). */

const T = {
  ru: { cabinet: 'Детский кабинет — практики с ребёнком', sos: '«Скорая помощь» — когда ребёнок злится и срывается', charts: 'Карты рождения — и для детей', trust: 'Счёт доверия ребёнка — отметки недели' },
  ua: { cabinet: 'Дитячий кабінет — практики з дитиною', sos: '«Швидка допомога» — коли дитина злиться й зривається', charts: 'Карти народження — і для дітей', trust: 'Рахунок довіри дитини — позначки тижня' },
  en: { cabinet: 'Kids’ cabinet — practices with your child', sos: '“First aid” — when a child is angry and breaks down', charts: 'Birth charts — for children too', trust: 'My child’s trust account — weekly marks' },
};
const tx = (k) => (T[getLang()] || T.ru)[k];

const LINKS = [
  { key: 'cabinet', href: '#/us?family=kids', icon: 'heart' },
  { key: 'sos', href: '#/sos', icon: 'medic' },
  { key: 'charts', href: '#/charts', icon: 'natal' },
  { key: 'trust', href: '#/check?id=trust', icon: 'check' }, // из «Анкет» (владелец 18.12.2026: «это не анкета»)
];

// Ссылка — тот же вид, что «Пять языков любви» в «Анкетах»: строка папки со стрелкой
const link = ({ key, href, icon }) => h('a', { class: 'help__folder surveys__link', href },
  h('span', { class: 'help__folder-summary' }, svg(icons[icon], 'help__chevron'), h('span', { class: 'help__folder-title' }, tx(key)), svg(icons.chevronRight, 'surveys__arrow')));

/** Плашка для «Артефактов»; пункта ещё нет (программа не пришла) — null. */
export function kidsPlate(ctx) {
  const item = help.content(ctx.lang)?.items.find((i) => i.key === 'kids');
  if (!item) return null;
  const heart = bookItem('kidsheart', side.get(), ctx.lang);
  const book = heart ? gate('kids.book', () => itemPlate(heart, ctx, null)) : h('p', { class: 'faint' }, laterText('books'));
  return itemPlate(item, ctx, null, { before: [book, ...LINKS.map(link)], extraCount: LINKS.length + 1 });
}
