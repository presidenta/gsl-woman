import { h } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { read, writeQuiet } from '../core/store.js';
import { current, request } from '../account/session.js';

/* НОМЕР КАБИНЕТА И КТО ПРИГЛАСИЛ — в настройках, в «Обо мне» (владелец 19.12.2026: «номер кабинета забрать в
   настройки отдельным пунктом… и кто пригласил: имя и номер кабинета»). В шапке и в карточке номера больше нет.
   Пригласившего знает игра: GET /api/game/inviter (сервер «Кванта» спрашивает её). Нет пригласителя (администратор,
   прямая регистрация) — строки нет. Ответ помнится на телефоне: без сети строка та же, экран не мигает. */

const KEY = 'inviter';
let asked = false;

const value = (text) => h('div', { class: 'cabinet-info__value' }, text);

export function cabinetInfo() {
  const a = current();
  if (!a) return null;
  const known = read(KEY, null);
  const inviterRow = h('div', { class: 'field', hidden: !known?.name },
    h('span', { class: 'field__label' }, t('settings.inviter')),
    value(known?.name ? line(known) : ''));
  if (!asked) {
    asked = true;
    request('/api/game/inviter').then((r) => {
      const inv = r?.inviter || null;
      writeQuiet(KEY, inv);
      inviterRow.hidden = !inv?.name;
      inviterRow.lastChild.textContent = inv?.name ? line(inv) : '';
    }).catch(() => { asked = false; });
  }
  return h('div', { class: 'cabinet-info' },
    a.accountNo ? h('div', { class: 'field' }, h('span', { class: 'field__label' }, t('settings.cabinetNo')), value(`№ ${a.accountNo}`)) : null,
    inviterRow);
}

const line = (inv) => (inv.accountNo ? `${inv.name} • № ${inv.accountNo}` : inv.name);
