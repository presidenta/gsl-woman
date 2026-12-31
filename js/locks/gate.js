import { h, svg } from '../core/dom.js';
import * as data from './data.js';
import { openWithKey } from './keys.js';
import { KEY_ICON } from './look/icons.js';
import { OPEN_FIRST } from './recommend.js';
import { lockImg } from './look/art.js';
import { lt } from './texts.js';

/* ЗАМОК НА ПУНКТЕ РАЗДЕЛА (README.md). Стыковка в разделе — одна строка:
     gate('charts.pyth', () => fold(…))
   Открыт (или замки выключены) — пункт как был; закрыт — вместо него карточка с замком: название и «Открыть ключом».
   make — функция: закрытое даже не строится. title — название пункта на языке приложения (в книге — название главы);
   нет — название из списка сервера.
   Закрытая карточка (владелец 04.12.2026: «всё должно быть лакшери»): замок и название — одной строкой на всю ширину,
   под ними — сколько ключей и небольшая кнопка «Открыть ключом»: тонкая золотая рамка и ключ (дизайнерский разбор
   04.12.2026: литая золотая кнопка спорила со списком).
   Открытый пункт помечен открытым замком у названия (владелец 02.12.2026: «замки визуально уже должны стоять — просто
   открытые»): видно, что здесь замок и он открыт. */
export function gate(id, make, title = '') {
  if (data.isOpen(id)) return markOpen(make());
  const name = title || data.titleOf(id);
  const keys = data.keys();
  return h('div', { class: 'lk-locked', dataset: { lock: id } },
    h('span', { class: 'lk-locked__icon', 'aria-hidden': 'true' }, lockImg('closed')),
    h('p', { class: 'lk-locked__title' }, name),
    id === OPEN_FIRST ? h('p', { class: 'faint lk-locked__note' }, lt('openFirst')) : null,
    h('div', { class: 'lk-locked__foot' },
      h('span', { class: 'lk-locked__hint' }, keys ? lt('keysTitle', { n: keys }) : lt('lockedHint')),
      keys ? h('button', { type: 'button', class: 'btn btn--small lk-locked__btn', onclick: () => openWithKey(id) }, svg(KEY_ICON), lt('openWith')) : null));
}

/** Открытый замок — в строке шапки пункта, по середине её высоты, у правого края (владелец 04.12.2026: «в один
    рядочек», не поверх надписей): у плашки — прямо перед стрелкой; у папки — последним, после числа «10 советов»,
    поэтому замки папок стоят одним столбиком. Шапки нет — в правом верхнем углу пункта. */
function markOpen(node) {
  if (!node || typeof node.querySelector !== 'function') return node;
  // Стандартный замок части, открытый (art.js; владелец 04.12.2026: на плашках — один аккуратный, без разнобоя)
  const mark = h('span', { class: 'lk-open', 'aria-hidden': 'true' }, lockImg('open'));
  mark.setAttribute('title', lt('openMark'));
  // Шапка — первая в пункте (своя), стрелку ищем только в ней: внутри пункта могут быть чужие плашки.
  // .help__folder-summary — строка-ссылка анкеты (goals.js, 24.12.2026: открытая ключом анкета была без замка)
  const head = node.querySelector('summary, .plate__head, .help__folder-summary');
  const arrow = head?.querySelector(':scope > .plate__arrow, :scope > .surveys__arrow');
  if (arrow) arrow.before(mark); // своя клетка в шапке (look.css), стрелка поворачивается без него
  else if (head) head.append(mark);
  else { node.classList.add('lk-has-lock'); mark.classList.add('lk-open--corner'); node.append(mark); }
  // Открыто — окошко с числом в своей шапке («10 тем») в зелёной рамке (владелец 04.12.2026: обводки у замков нет);
  // числа нет («Квадрат Пифагора») — зелёной становится сама стрелка, которую нажимают (владелец 04.12.2026)
  const chip = head?.querySelector('.plate__chip, .help__count');
  if (chip) chip.classList.add('lk-chip-open');
  else (arrow || head?.querySelector('.help__chevron, .fold__arrow'))?.classList.add('lk-arrow-open');
  return node;
}
