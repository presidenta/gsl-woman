import { h, add } from '../../core/dom.js';
import { gate } from '../../locks/gate.js'; // замки (js/locks/, 02.12.2026)
import { itemLock } from '../../locks/ids.js';
import { t } from '../../core/i18n.js';
import * as help from '../../help/help.js';
import * as meet from '../../meet/meet.js';
import { itemPlate, openPlate } from '../help/help.js';
import { photo, fixed, byKey } from '../../photos/photos.js';
import { chapmanItem } from '../../books/chapman/index.js'; // Чепмен «Четыре сезона брака» своими словами (29.11.2026)
import { valyaevaWomanItem } from '../../books/valyaeva-woman/index.js'; // Валяева «Предназначение быть женщиной», пересказ (18.12.2026)
import { valyaevaWifeItem } from '../../books/valyaeva-wife/index.js'; // Валяева «Искусство быть женой и музой», пересказ (22.12.2026)
import { valyaevaMamaItem } from '../../books/valyaeva-mama/index.js'; // Валяева «Предназначение быть мамой», пересказ (23.12.2026)
import { valyaevaCrisisItem } from '../../books/valyaeva-crisis/index.js'; // Валяева «Женщина, которая приручила кризис», пересказ (23.12.2026)
import * as side from '../../side/side.js';

/* ЭКРАН «ТАЙНЫЙ АРХИВ» (#/archive; до 22.11.2026 — «Библиотека», в коде — до сборки 240; владелец 15.11.2026: «библиотеку вынесем отдельно — это немножко библиотека, это не
   помощь; в помощи — что-то быстрое»). Те же пункты, что были в «Помощи» под заголовком «Библиотека»: слова, КПК /
   «Что ей нужно», авторы, темы, правила дома, идеи свиданий, комплименты. Данные — те же (поле help программы),
   плашки — из screens/help/help.js. Без вопросов (они в «Помощи») и без «Красного флага» (свой экран). */

/** Пришли с «Моей кнопки» (#/archive?open=types | rules | dates | topics) — плашка открыта и видна сразу. */
export function onEnter() {
  const key = new URLSearchParams(location.hash.split('?')[1] || '').get('open');
  if (key) openPlate(key);
}

export function render(view, ctx) {
  const data = help.content(ctx.lang);
  if (!data) {
    add(view, h('h1', { class: 'screen-title' }, t('archive.title')), h('p', { class: 'card__text' }, t('help.waiting')));
    return;
  }
  const verdicts = meet.content(ctx.lang)?.verdicts || null;
  // Без вопросов («Вопросы»), «Красного флага» (свой экран), комплиментов (своя плашка в «Артефактах», с 76) и анкет
  // (свой раздел «Анкеты» в «Артефактах», с 176)
  const items = data.items.filter((i) => !['questions', 'surveys', 'redline', 'compliments', 'kids'].includes(i.key));
  // Книга Чепмена — после «9 заповедей гештальта» (своя папка js/books/chapman/, с приложением, а не с сервера)
  const at = items.findIndex((i) => i.key === 'gestalt');
  // «Пять путей к сердцу ребёнка» с 274 — в плашке «Дети» «Артефактов» (js/kids-guide/): одна книга — одно место
  // За Чепменом — пересказы книг Ольги Валяевой (js/books/valyaeva-*/, владелец 18.12.2026)
  items.splice(at < 0 ? items.length : at + 1, 0, chapmanItem(side.get(), ctx.lang), valyaevaWomanItem(side.get(), ctx.lang), valyaevaWifeItem(side.get(), ctx.lang), valyaevaMamaItem(side.get(), ctx.lang), valyaevaCrisisItem(side.get(), ctx.lang));
  add(view,
    h('h1', { class: 'screen-title' }, t('archive.title')),
    h('p', { class: 'help__intro' }, t('archive.lead')),
    // «Интим 18⁺» (с 161 — «Если постучишь в мою тайную дверь») стоял здесь первой плашкой; владелец 22.11.2026:
    // «это не библиотека» — плашка перенесена в «Артефакты» (screens/goals/)
    // «Секретные материалы» — с 172 в «Артефактах» (screens/goals/), здесь — только книга целиком
    // У каждого пункта — своё постоянное фото (js/photos/catalog.js → FIXED.archive): пирамиды, «JSL», игры
    // Замки (этап 5, владелец 02.12.2026): книга — на каждые 2 главы (внутри itemPlate), короткий пункт — целиком (js/locks/ids.js)
    // Место в ряду FIXED — только у пунктов без своего фото (BY_KEY): новая книга со своим кадром не сдвигает чужие (22.12.2026)
    ...((row) => items.map((item) => {
      const shot = byKey('archive', item.key) ?? fixed('archive', row++);
      const make = () => itemPlate(item, ctx, verdicts, { photo: photo(shot), archive: true });
      const id = itemLock(item.key, item.groups, item.oneLock);
      return id ? gate(id, make, item.title) : make();
    }))(0),
  );
}
