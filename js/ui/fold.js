import { h, svg } from '../core/dom.js';
import { t, plural } from '../core/i18n.js';
import { read, remove } from '../core/store.js';
import { icons } from './icons.js';
import { endButton, backTo } from '../fold-end/fold-end.js';

/* СВОРАЧИВАЕМАЯ КАРТОЧКА (владелец 13.11.2026: «стрелочка вниз сворачивает весь раздел; свёрнут — стоит только
   стакан, сбоку короткий текст; нажал стрелочку — всё развернулось, выполнил, закрыл»).

   Свёрнута: слева маленький рисунок (стакан, фигура), рядом название и одна строка, справа отметка «сделано» и
   стрелка. Развёрнута: название остаётся шапкой, ниже — весь раздел. Нажатие на шапку раскрывает и сворачивает;
   движение — по высоте, плавно. По умолчанию свёрнута; что раскрыто — помнится только до нового запуска (376).

   Рисунок в шапке и в разделе — ОДИН И ТОТ ЖЕ узел: в стакане и фигуре свои id градиентов, две копии на странице
   спутали бы заливки. Карточка сама переносит его — onToggle(open) получает, куда положить: thumb или раздел. */

/* ПО УМОЛЧАНИЮ ВСЁ ЗАКРЫТО (376, владелец 23.12.2026: «все плашки закрыты всегда; человек сам себе открывает то, что
   ему нужно, — мужчина, женщина, роли нет; чтобы мало места на экране занимало»). Раскрытое помнится только пока
   приложение открыто — экран перерисовывается на каждую запись, и открытая карточка не должна схлопываться. Новый
   запуск — всё снова закрыто. Прежняя запись на телефоне (ключ fold, до 376 помнила раскрытое навсегда) — стирается. */
const OLD_KEY = 'fold';
const opened = new Set();
let oldGone = false;

export const isOpen = (id) => opened.has(id);

function remember(id, open) {
  if (open) opened.add(id);
  else opened.delete(id);
}

function forgetOld() {
  if (oldGone) return;
  oldGone = true;
  if (read(OLD_KEY, null) !== null) remove(OLD_KEY);
}

/* КУБОК ПРИОРИТЕТА (318–319, владелец 08.12.2026: «олимпийская система — 1 золото, 2 серебро, 3 бронза»; 319 — по
   макету владельца: «кубок с цифрой — в кружок, в названии — цифра и надпись цветом металла»). Квест дня — 1,
   Я-сообщение — 2, Пять языков любви — 3. Кубок с цифрой стоит в кружке вместо значка, кружок — в кольце металла;
   название — цветом металла, без цифры (320, владелец: «цифры в названии лишние — только текст»); у золотой
   карточки — лёгкий золотой отлив. Ничего не мигает и не гаснет
   после выполнения (выполнение показывает зелёное «+N балл»). Цвет — классами и переменными (tokens.css: --c-cup-N):
   у атрибутов SVG переменных нет, а градиент с id в двух копиях карточки спутал бы заливки. */
const cup = (n) => svg(`<svg viewBox="0 0 24 26" focusable="false">
  <path class="cup__line" d="M4.9 4H2.6c0 3.8 1.6 6.3 4.5 7.1M19.1 4h2.3c0 3.8-1.6 6.3-4.5 7.1"/>
  <path class="cup__metal" d="M4.4 1h15.2v7.6a7.6 7.6 0 0 1-15.2 0z"/>
  <path class="cup__shine" d="M6.6 3v5.6a5.4 5.4 0 0 0 1.8 4"/>
  <path class="cup__metal" d="M10.5 16h3l.8 3.7h-4.6z"/>
  <rect class="cup__metal" x="6.3" y="19.6" width="11.4" height="4.6" rx="1.2"/>
  <text class="cup__num" x="12.4" y="13.1" text-anchor="middle">${n}</text>
</svg>`, `fold__medal cup--${n}`);

/** Кавычки внутри кавычек: «Где кнопка «повторить»?» → «Где кнопка „повторить“?» — по правилам русского письма. */
const quoteInner = (s) => s.replace(/«/g, '„').replace(/»/g, '“');

/**
 * id — что помнить; icon — значок шапки; title, lead — название и строка в свёрнутом виде; teaser — весёлая
 * фраза после названия через тире (карточка дня); keepLead — название видно и в раскрытом виде, крупно (карточка
 * задания: «Магия рук» стоит под подписью, а не в теле под значком); lead — строка или узел; status — узел справа
 * (идущий счёт); points — баллы дня за этот раздел (score/): больше нуля — раздел сделан: стрелка светится золотом,
 * после названия зелёным «+N балл» (владелец 14.11.2026, сборка 57); body — содержимое раздела; above — узел над подписью;
 * rank — 1, 2 или 3: кубок приоритета в кружке вместо значка, название цветом металла (318–320). Вернёт { node, thumb, isOpen() }: thumb — место
 * для рисунка в шапке; onToggle(open) зовётся при каждом раскрытии и сворачивании (и сразу при создании).
 */
export function foldCard({ id, cls = '', icon, title, teaser = '', lead = '', keepLead = false, status = null, points = 0, body = [], onToggle = null, above = null, rank = 0 }) {
  forgetOld();
  let open = isOpen(id);
  const thumb = h('span', { class: 'fold__thumb', 'aria-hidden': 'true' });
  const inner = h('div', { class: 'fold__inner' }, ...body);
  const panel = h('div', { class: 'fold__body', id: `fold-${id}` }, inner);
  // Шапка — как плашка «В поиске» (владелец 15.11.2026: «столбиком»): слева значок в золотом круге (в свёрнутом
  // виде вместо него — рисунок, если он есть), справа столбиком подпись и название, стрелка справа
  const head = h('button', { type: 'button', class: 'fold__head', 'aria-controls': `fold-${id}` },
    h('span', { class: 'fold__mark', 'aria-hidden': 'true' }, thumb, h('span', { class: 'fold__badge' }, rank ? cup(rank) : svg(icon, 'fold__icon'))),
    h('span', { class: 'fold__text' },
      // above — узел над подписью (гриф «Совершенно секретно» у главы «Секретных материалов», 22.11.2026)
      above,
      // Баллы — сразу за последним словом названия, в той же строке (владелец 15.11.2026: «далеко от текста»)
      h('span', { class: 'caps fold__title' },
        rank ? h('span', { class: 'fold__name' }, title) : title,
        // «ЗАДАНИЕ ДНЯ — «Это шутка или магия?»» (владелец 15.11.2026): фраза за подписью через тире, в кавычках
        teaser ? h('span', { class: 'fold__teaser' }, ` — «${quoteInner(teaser)}»`) : null,
        points > 0 ? h('span', { class: 'fold__plus' }, ` +${points} ${plural(points, 'plural.points')}`) : null),
      lead ? h('span', { class: `fold__lead${keepLead ? ' fold__lead--keep' : ''}` }, lead) : null,
    ),
    h('span', { class: 'fold__side' },
      status,
      h('span', { class: 'fold__arrow' }, svg(icons.chevronRight, 'fold__chevron')),
    ),
  );
  const node = h('section', { class: `card fold ${cls}${points > 0 ? ' is-done' : ''}${rank ? ` fold--rank-${rank}` : ''}`.trim() }, head, panel);

  /* «⌃ СВЕРНУТЬ» ВНИЗУ — у каждой карточки (владелец 23.12.2026: «закрыть делаем в каждой вкладке… в конце открытого
     окошка, как в книжках, абсолютно для всех разделов»): золотая черта и кнопка, как у глав (js/fold-end/). Нажал —
     карточка свернулась, экран вернулся к её шапке. */
  inner.append(endButton(title, () => {
    open = false;
    remember(id, false);
    apply();
    backTo(head);
  }));

  /* Вид (класс, подписи, inert) — СРАЗУ при создании, а не в микрозадаче. Раньше карточка строилась закрытой, а
     раскрывалась после отрисовки: при каждой перерисовке экрана (сообщение партнёра, запись с сервера) все открытые
     карточки схлопывались и заново плавно раскрывались полсекунды, прокрутка прыгала 1616 → 1127 → 1778 — экран
     «переписывался» на глазах (владелец 06.12.2026: «экран опять дёргается»). Создана уже раскрытой — перехода нет. */
  function paint() {
    node.classList.toggle('is-open', open);
    head.setAttribute('aria-expanded', String(open));
    head.setAttribute('aria-label', `${title}: ${open ? t('fold.close') : t('fold.open')}`);
    inner.inert = !open;
  }

  function apply() {
    paint();
    onToggle?.(open);
  }

  head.addEventListener('click', () => {
    open = !open;
    remember(id, open);
    apply();
  });
  paint();
  // onToggle «сразу при создании» — по-прежнему после возврата карточки: вызывающий ещё должен получить thumb
  queueMicrotask(() => onToggle?.(open));
  return { node, thumb, isOpen: () => open };
}
