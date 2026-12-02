import { h, svg } from '../core/dom.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import * as data from './data.js';
import { recommended } from './recommend.js';
import { KEY_ICON, LOCK_ICON } from './look/icons.js';
import { playTurn } from './look/turn.js';
import { lt } from './texts.js';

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
  }, svg(LOCK_ICON), h('span', {}, l.title));
}

/** Лист «Твои ключи». profile — профиль отношений (для подсказки). */
export function openKeys(profile) {
  const closed = data.catalog().filter((l) => !data.unlocked(l.id));
  const rec = recommended(profile);
  const groups = Object.entries(data.sections())
    .map(([key, title]) => [title, closed.filter((l) => l.section === key)])
    .filter(([, list]) => list.length);
  openSheet({
    title: lt('keysTitle', { n: data.keys() }),
    content: h('div', { class: 'lk-pick' },
      h('p', { class: 'card__text' }, data.keys() ? lt('keysLead') : lt('keysNone')),
      h('p', { class: 'faint' }, lt('streak', { n: data.streak() })),
      data.on() ? null : h('p', { class: 'faint lk-trial' }, lt('trial')),
      ...(rec.length && data.keys() ? [
        h('h3', { class: 'caps lk-pick__group' }, lt('recommend')),
        h('p', { class: 'faint' }, lt('recommendNote')),
        ...rec.map((l) => pickItem(l, true)),
      ] : []),
      ...(data.keys() ? [h('h3', { class: 'caps lk-pick__group' }, lt('all')), ...groups.flatMap(([title, list]) => [
        h('p', { class: 'caps lk-pick__group' }, title), ...list.map((l) => pickItem(l)),
      ])] : []),
      !closed.length ? h('p', { class: 'card__text' }, lt('allOpen')) : null),
  });
}

/** Кнопка в шапке (видна сразу — и в тестовом режиме); не вошёл — null. Новый ключ — кнопка коротко светится. */
let seen = null;
export function headerButton(profile) {
  if (!data.known()) return null;
  const n = data.keys();
  const btn = h('button', {
    type: 'button', class: `icon-btn lk-key${seen !== null && n > seen ? ' is-new' : ''}`, 'aria-label': lt('keysTitle', { n }),
    onclick: () => openKeys(profile),
  }, svg(KEY_ICON), n ? h('span', { class: 'lk-key__n' }, String(n)) : null);
  seen = n;
  return btn;
}
