import { h, svg } from '../core/dom.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import * as data from './data.js';
import { OPEN_FIRST, firstOnTop, recommended } from './recommend.js';
import { KEY_ICON } from './look/icons.js';
import { lockImg, keyImg, peekLock } from './look/art.js';
import { playTurn } from './look/turn.js';
import { lt, ltHas } from './texts.js';

/* КЛЮЧИ УЧАСТНИКА (README.md): кнопка в шапке — золотой ключ и число; нажал — лист «Твои ключи»: подсказка, что открыть,
   и все замки по разделам. Нажал замок — ключ поворачивается в замке (look/turn.js), замок открыт. Видно сразу, и пока
   замки выключены, — тестовый режим (владелец 02.12.2026). */

/** Открыть замок ключом — с анимацией; потом приложение перерисуется само (data.set). */
export async function openWithKey(id) {
  if (data.keys() < 1) { toast({ title: lt('noKeys') }); return false; }
  try {
    await data.open(id);
    playTurn();
    toast({ title: lt('opened', { title: data.titleOf(id) }) });
    return true;
  } catch {
    toast({ title: lt('offline') });
    return false;
  }
}

function pickItem(l, rec = false) {
  return h('button', {
    type: 'button', class: `lk-pick__item${rec ? ' is-rec' : ''}`,
    onclick: async () => { if (await openWithKey(l.id)) closeSheet(); },
  }, lockImg('closed'), h('span', {}, data.nameOf(l),
    rec && l.id === OPEN_FIRST ? h('span', { class: 'faint lk-pick__note' }, lt('openFirst')) : null));
}

/** Картинки ближайших модных замков (сколько ключей — столько открытий подряд, до трёх) — в кэш браузера заранее. */
function preloadNextLocks() {
  for (let k = 0; k < Math.min(3, Math.max(1, data.keys())); k += 1) {
    for (const url of Object.values(peekLock(k).src)) { const img = new Image(); img.src = url; }
  }
}

/** Лист «Твои ключи». profile — профиль отношений (для подсказки). */
export function openKeys(profile) {
  preloadNextLocks(); // замки для анимации — заранее, чтобы ключ не вставлялся в пустоту
  const closed = data.catalog().filter((l) => !data.unlocked(l.id));
  const rec = recommended(profile);
  const groups = Object.entries(data.sections())
    .map(([key, title]) => [ltHas(`section.${key}`) ? lt(`section.${key}`) : title, firstOnTop(closed.filter((l) => l.section === key))])
    .filter(([, list]) => list.length);
  openSheet({
    title: lt('keysTitle', { n: data.keys() }),
    content: h('div', { class: 'lk-pick' },
      h('p', { class: 'card__text' }, data.keys() ? lt('keysLead') : lt('keysNone')),
      data.on() ? null : h('p', { class: 'faint lk-trial' }, lt('trial')),
      // «Рекомендуем открыть» — в золотой рамке, заголовок ярким золотом (владелец 04.12.2026: «должно ярко выделяться»)
      rec.length && data.keys() ? h('section', { class: 'lk-rec' },
        h('h3', { class: 'lk-rec__title' }, svg(KEY_ICON), lt('recommend')),
        h('p', { class: 'faint lk-rec__note' }, lt('recommendNote')),
        ...rec.map((l) => pickItem(l, true))) : null,
      ...(data.keys() ? [h('h3', { class: 'caps lk-pick__group' }, lt('all')), ...groups.flatMap(([title, list]) => [
        h('p', { class: 'caps lk-pick__group' }, title), ...list.map((l) => pickItem(l)),
      ])] : []),
      !closed.length ? h('p', { class: 'card__text' }, lt('allOpen')) : null),
  });
}

/** Кнопка в шапке (видна сразу — и в тестовом режиме); не вошёл — null. Новый ключ — кнопка коротко светится.
    Владелец 04.12.2026: ключей нет — в кружке ключ; есть — в кружке число, ключик подвешен сверху, как колокольчик. */
let seen = null;
export function headerButton(profile) {
  if (!data.known()) return null;
  const n = data.keys();
  const btn = h('button', {
    type: 'button', class: `icon-btn lk-key${seen !== null && n > seen ? ' is-new' : ''}`, 'aria-label': lt('keysTitle', { n }),
    onclick: () => openKeys(profile),
  }, ...(n ? [h('span', { class: 'lk-key__n' }, String(n)), keyImg('lk-key__pendant')] : [svg(KEY_ICON)]));
  seen = n;
  return btn;
}
