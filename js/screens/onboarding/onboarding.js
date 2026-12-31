import { h, svg, add } from '../../core/dom.js';
import { t } from '../../core/i18n.js';
import { isoDate, isValidIso } from '../../core/dates.js';
import * as settings from '../../settings/settings.js';
import { current as currentAccount } from '../../account/session.js';
import * as permission from '../../reminders/permission.js';
import { kick } from '../../reminders/server.js';
import { field, dateField } from '../../ui/controls.js';
import { icons } from '../../ui/icons.js';
import { brand } from '../../ui/brand.js';
import { timeFields } from '../settings/settings.js';
import { needed, relationsField } from './relations.js';

/* ПЕРВЫЙ ВХОД: одна страница без нижней панели — имя, отношения (женская часть: пустое поле, выбрать обязательно), дата старта, время
   напоминаний. Язык — в настройках.
   «Начать путь» сохраняет всё и тут же просит разрешение на уведомления: окно разрешения браузер
   показывает только в ответ на нажатие, и это самый понятный для женщины момент — она сама начинает. */

// Набранное живёт вне отрисовки: экран может перерисоваться (пришли данные с сервера), а имя и дата остаются
let draft = null;

export function render(view, { onDone }) {
  const s = settings.get();
  const who = currentAccount()?.userId || '';
  // Имя — из аккаунта «Кванта», первым словом: «как к тебе обращаться», а не полное имя
  const accountName = (currentAccount()?.displayName || '').trim().split(/\s+/)[0] || '';
  if (draft?.who !== who) draft = { who, name: s.name || accountName, startDate: s.startDate || isoDate(), times: { ...s.times }, profile: null };

  const name = field({ label: t('onboarding.nameLabel'), placeholder: t('settings.namePh'), value: draft.name, maxlength: 40, autocomplete: 'given-name' });
  const start = dateField({ label: t('onboarding.startLabel'), hint: t('settings.startHint'), value: draft.startDate });

  name.control.addEventListener('input', () => { draft.name = name.control.value; });
  for (const ev of ['input', 'change']) start.control.addEventListener(ev, () => { draft.startDate = start.control.value; });

  const rel = needed(s) ? relationsField({ value: draft.profile, onChange: (v) => { draft.profile = v; } }) : null;

  const begin = h('button', { type: 'button', class: 'btn btn--gold btn--block onboarding__begin' }, t('onboarding.begin'), svg(icons.chevronRight));
  begin.addEventListener('click', () => {
    if (rel && !rel.check()) return;
    settings.update({
      onboarded: true,
      lang: s.lang,
      name: name.control.value.trim(),
      startDate: isValidIso(start.control.value) ? start.control.value : isoDate(),
      times: draft.times,
      ...(rel ? { profile: rel.value() } : {}),
    });
    draft = null;
    /* Ответа про уведомления не ждём: человек может ответить через минуту, а переход на «Сегодня» выбросил бы его с
       экрана, куда он уже ушёл (27.12.2026). Разрешил — расписание сразу уходит на сервер. */
    if (permission.state() === 'default') permission.request().then((answer) => answer === 'granted' && kick());
    onDone();
  });

  add(view,
    h('div', { class: 'onboarding' },
      h('div', { class: 'onboarding__mark' }, svg(icons.sparkle)),
      h('p', { class: 'caps onboarding__eyebrow' }, t('onboarding.eyebrow')),
      h('h1', { class: 'onboarding__brand gold-text' }, brand()),
      h('p', { class: 'onboarding__tagline' }, t('app.tagline')),
      h('p', { class: 'onboarding__lead' }, t('onboarding.lead')),

      h('section', { class: 'card onboarding__form' },
        name.node,
        rel?.node,
        start.node,
        h('div', { class: 'field' },
          h('span', { class: 'field__label' }, t('onboarding.timesLabel')),
          timeFields(draft.times, (slot, value) => { draft.times[slot] = value; }),
        ),
      ),
      begin,
    ),
  );
}
