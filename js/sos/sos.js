import { h, svg, add } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { plateLink } from '../ui/plate.js';
import { folder } from '../screens/help/help.js';
import * as side from '../side/side.js';
import { content } from './content-ru.js';
import { contentUa } from './content-ua.js';
import { got } from '../later/later.js';
import { sosText } from './texts.js';

/* ЭКРАН «СКОРАЯ ПОМОЩЬ ДЛЯ ПАРЫ» (#/sos, владелец 29.11.2026). Красный крест в кружке; разделы — папками, как в
   «Помощи»; разделы-тревоги («Если накрыло», «Панические атаки», «Безопасность») — красным названием. */

const sideOf = () => (side.get() === 'man' ? 'man' : 'woman');

/** Плашка в «Артефактах» (screens/goals/): красный крест; в названии «для пары» — красным, как «Красный флаг —
    Оценивать запрещено» (владелец 29.11.2026); под названием — фразы-якоря. */
export function sosPlate(lang) {
  const T = sosText(lang);
  const [head, tail] = T.plate;
  return plateLink({ href: '#/sos', cls: 'plate--red', icon: icons.medic, title: [`${head} `, h('span', { class: 'plate__red' }, tail)], lead: T.lead[sideOf()] });
}

/** Спокойная часть красного названия — обычным цветом текста (`.sos__calm`): «Панические атаки. Что делать? Скорая
    помощь» — «Что делать?» белым (владелец 29.11.2026: золото на красном нечитабельно). */
function calmPart(node, part) {
  const title = node.querySelector('.help__folder-title');
  const text = title?.textContent || '';
  const at = text.indexOf(part);
  if (at < 0) return;
  title.replaceChildren(text.slice(0, at), h('span', { class: 'sos__calm' }, part), text.slice(at + part.length));
}

export function render(view, ctx) {
  const T = sosText(ctx.lang);
  // Украинский — content-ua.js (29.11.2026), английский — content-en.js (30.12.2026, грузится позже: js/later/)
  const { groups } = ({ ua: contentUa, en: got('sosEn')?.contentEn }[ctx.lang] || content)(sideOf());
  add(view,
    h('div', { class: 'redflag__head' },
      h('span', { class: 'plate__icon redflag__icon sos__icon', 'aria-hidden': 'true' }, svg(icons.medic)),
      h('h1', { class: 'screen-title redflag__title' }, T.title)),
    h('p', { class: 'help__intro' }, T.intro),
    T.langNote ? h('p', { class: 'faint' }, T.langNote) : null,
    h('div', { class: 'card sos' }, ...groups.map((g) => {
      const node = folder(g);
      if (g.alarm) node.classList.add('sos__alarm');
      if (g.calm) calmPart(node, g.calm);
      // «Читать в книге» — разделы о детях ведут в книгу «Пять путей к сердцу ребёнка» (js/books/kids-heart/)
      if (g.link) node.querySelector('.help__folder-body')?.append(h('p', { class: 'sos__read' }, h('a', { class: 'kp-read', href: g.link.href }, g.link.text)));
      return node;
    })),
  );
}
