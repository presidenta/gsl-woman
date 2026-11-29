import { h, svg } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import { icons } from '../ui/icons.js';

/* КОНЕЦ РАЗДЕЛА (владелец 29.11.2026: «непонятно, где заканчивается раздел… хотелось бы в конце значок „свернуть“ —
   мотать в самый верх, чтобы свернуть, неудобно; и обозначение, что это конец именно этого раздела; так везде»).
   У каждой раскрывашки для чтения (папка .help__folder и плашка .plate--panel) в самом конце — золотая черта и кнопка
   «⌃ Свернуть» мелко по центру (владелец: «без названия — и так понятно, что конец; экономим место»). Нажал — раздел сворачивается, а экран возвращается к его заголовку.
   Раскрытый раздел обведён золотой рамкой (fold-end.css) — видно, где он начинается и где кончается.
   Стыковка: main.js → foldEnd.decorate(view) после каждой отрисовки; раздел, который открыли позже, получает конец
   при открытии (событие toggle). */

const FOLDS = 'details.help__folder, details.plate--panel';
const WORD = { ru: 'Свернуть', ua: 'Згорнути', en: 'Collapse' };
export const word = () => WORD[getLang()] || WORD.ua;

/** Название раздела — из его заголовка: для чтеца экрана («Свернуть: …»), на экране его нет. */
function titleOf(d) {
  const head = d.querySelector(':scope > summary');
  const t = head?.querySelector('.help__folder-title, .plate__title') || head;
  return (t?.textContent || '').replace(/\s+/g, ' ').trim();
}

/** Свернуть раздел и вернуть экран к его заголовку, если он ушёл вверх. */
function fold(d) {
  d.open = false;
  const head = d.querySelector(':scope > summary');
  if (head && head.getBoundingClientRect().top < 0) {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    head.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
  }
  head?.focus({ preventScroll: true });
}

/** Конец раздела — последним в раскрывашке: виден, только когда она открыта. */
export function end(d) {
  if (!d.matches?.(FOLDS) || d.querySelector(':scope > .fold-end')) return;
  const title = titleOf(d);
  d.append(h('div', { class: 'fold-end' },
    h('button', { type: 'button', class: 'fold-end__btn', 'aria-label': title ? `${word()}: ${title}` : word(), onclick: () => fold(d) },
      svg(icons.chevronRight, 'fold-end__icon'),
      h('span', {}, word()))));
}

/** После отрисовки экрана: конец — у каждого раздела для чтения (и у вложенных глав). */
export function decorate(v) {
  v?.querySelectorAll(FOLDS).forEach(end);
}

// Раздел, нарисованный позже (книга подгрузилась, плашка в ленте), — получает конец, когда его открыли
document.addEventListener('toggle', (e) => { if (e.target.open) end(e.target); }, true);
