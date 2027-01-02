import { h, svg, add } from '../../core/dom.js';
import { t, setLang } from '../../core/i18n.js';
import { LANGS, SLOTS } from '../../config.js';
import { isValidIso, isValidTime } from '../../core/dates.js';
import * as settings from '../../settings/settings.js';
import * as permission from '../../reminders/permission.js';
import { busy } from '../../core/busy.js';
import * as sync from '../../sync/sync.js';
import { nativeCard } from './native-card.js';
import { field, dateField, switchRow, segmented } from '../../ui/controls.js';
import * as sections from '../../sections/sections.js';
import * as push from '../../push/push.js';
import { kick as sendReminders } from '../../reminders/server.js';
import { rt } from '../../reminders/texts.js';
import { isIOS, standalone } from '../../install/install.js';
import * as side from '../../side/side.js';
import { icons } from '../../ui/icons.js';
import { toast } from '../../ui/toast.js';
import { accountCard } from '../../account/avatar.js';
import { cabinetInfo } from '../../cabinet-info/cabinet-info.js';
import { installCard } from '../../install/install.js';
import { backupCard } from '../../backup/index.js';
import { checkNow } from '../../core/updates.js';
import { PROFILES } from '../../profile/profile.js';
import { langData } from '../../program/source.js';
import { questMark } from '../../quest/quest.js';
// Данные рождения для «Карт рождения» — здесь, в «Про меня» (владелец 26.11.2026); хранятся в анкете (js/anketa/)
import * as anketaData from '../../anketa/data.js';
import { formView } from '../../anketa/form.js';
import { at } from '../../anketa/texts.js';
import * as inbox from '../../anketa/inbox.js';
import { request } from '../../account/session.js';
import { shortcutCard } from '../../shortcut/shortcut.js'; // своя кнопка на панели (239)

/* ЭКРАН «НАСТРОЙКИ»: аккаунт «Кванта» (фото, имя, кабинет), значок на экран, мои отношения (профиль программы),
   «Пять языков любви», обо мне (имя, язык), дата старта, время трёх напоминаний, уведомления, данные.
   Каждое изменение сохраняется сразу — кнопки «Сохранить» здесь нет, как и в спорте. */

/* «Обновить» — в карточке аккаунта рядом с «Выйти»: одним нажатием подтянуть новую версию и сверить данные с
   сервером. Окно показывает номер версии и когда последний раз сохранено на сервере. Новая версия есть —
   страница сама перезагрузится на неё (core/updates.js). */
function updateButton() {
  const btn = h('button', { type: 'button', class: 'icon-btn account__icon settings__update', 'aria-label': t('update.check'), title: t('update.check') }, svg(icons.refresh));
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.classList.add('is-spinning');
    // Одно нажатие — и версия, и копия на сервере, в одном окне (владелец 13.11.2026)
    const [{ result, mine, site }] = await Promise.all([checkNow(), sync.now()]);
    btn.classList.remove('is-spinning');
    btn.disabled = false;
    toast({ title: t(`update.${result}`, { mine, site: site || '…' }), text: syncText(), ms: result === 'latest' ? 5000 : 9000 });
  });
  return btn;
}

export const LANG_LABELS = { ua: 'Українська', ru: 'Русский', en: 'English' };

/** Выбор языка — общий для настроек и первого входа. */
/* Язык — выпадающим списком, как на всех наших сайтах (владелец 12.11.2026: «не три кнопки, а выпадающее
   меню, и только в настройках — освободи место для чтения и письма»). Свой список телефона: на Android и
   iPhone он открывается родным окном выбора. */
export function langSelect(current, onPick) {
  const id = 'lang-select';
  const select = h('select', { id, class: 'input select__control', 'aria-label': t('settings.lang') },
    ...LANGS.map((l) => h('option', { value: l, selected: l === current }, LANG_LABELS[l])));
  select.addEventListener('change', () => onPick(select.value));
  return { id, node: h('div', { class: 'select' }, select, svg(icons.chevronRight, 'select__chevron')) };
}

/** Три поля времени в ряд — тоже общие. */
/* Время трёх напоминаний — строками: слева «Утро» и зачем оно (задание дня), справа время. Три поля в ряд на
   телефоне вылезали за край: у системного поля времени своя ширина (владелец 12.11.2026). */
export function timeFields(times, onPick) {
  return h('div', { class: 'time-list' },
    ...SLOTS.map((slot) => {
      const id = `time-${slot}`;
      const input = h('input', { id, class: 'input time-list__input', type: 'time', value: times[slot], required: true });
      input.addEventListener('change', () => {
        if (isValidTime(input.value)) onPick(slot, input.value);
      });
      return h('div', { class: 'time-list__row' },
        h('label', { class: 'time-list__name', for: id },
          h('strong', {}, t(`settings.${slot}`)),
          h('span', { class: 'time-list__hint' }, t(`settings.${slot}Hint`)),
        ),
        input,
      );
    }),
  );
}

function notificationsBlock(ctx) {
  const state = permission.state();
  let body;
  if (state === 'granted') body = h('div', {},
    h('p', { class: 'settings__ok' }, svg(icons.check, 'settings__ok-icon'), t('settings.notifOn')),
    // Напоминания с сервера — и при закрытом приложении, и на iPhone (reminders/server.js); в APK их ставит телефон
    push.supported() ? h('p', { class: 'field__hint' }, rt('on')) : null,
    h('p', { class: 'field__hint' }, push.supported() ? t('settings.notifMessages') : t('settings.notifMessagesApp')));
  else if (state === 'denied') body = h('p', { class: 'field__hint' }, t('settings.notifDenied'));
  // iPhone в Safari: уведомления есть только у GSL со значка на экране «Домой»
  else if (state === 'unsupported') body = h('p', { class: 'field__hint' }, isIOS() && !standalone() ? rt('ios') : t('settings.notifUnsupported'));
  else {
    body = h('button', {
      type: 'button',
      class: 'btn btn--gold btn--block',
      onclick: async () => {
        await permission.request();
        // Разрешила — сразу подписка на сообщения пары и семьи (js/push/)
        await push.ensure();
        // И напоминания дня — расписание сразу на сервер (js/reminders/server.js)
        await sendReminders();
        ctx.rerender();
      },
    }, svg(icons.bell), t('settings.notifAsk'));
  }
  return body;
}

/* Копия на сервере (sync/) одной строкой — для окна по значку обновления: когда последний раз сохранено, сколько
   ждёт отправки, или что сеть пропала. */
function syncText() {
  const st = sync.status();
  let text;
  if (st.status === 'offline') text = t('sync.offline');
  else if (!st.savedAt) text = t('sync.first');
  else {
    const d = new Date(st.savedAt);
    const sameDay = d.toDateString() === new Date().toDateString();
    const when = sameDay ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : d.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    text = t('sync.saved', { when });
  }
  if (st.pending) text += ` · ${t('sync.pending', { n: st.pending })}`;
  return text;
}

/* ЧАСТЬ ПРИЛОЖЕНИЯ — только администратору (владелец 13.11.2026: пол меняет только администратор). Себе он меняет
   его здесь, чтобы смотреть обе части: сервер сохраняет (gsl/gender.js), приложение перекрашивается, приходит
   программа другой части, а данные телефона сверяются уже с ней — записи каждой части лежат отдельно. */
function partCard(ctx) {
  if (ctx.account?.role !== 'admin') return null;
  return h('section', { class: 'card settings__section' },
    h('h2', { class: 'caps settings__heading' }, t('settings.part')),
    h('p', { class: 'faint settings__hint' }, t('settings.partHint')),
    segmented({
      label: t('settings.part'),
      value: side.SIDES[side.get() || 'woman'].gender,
      options: [{ value: 'female', label: t('settings.partWoman') }, { value: 'male', label: t('settings.partMan') }],
      onChange: (gender) => ctx.switchSide(gender).catch(() => toast({ title: t('gender.fail') })),
    }),
  );
}

/* МОИ ОТНОШЕНИЯ — профиль программы (profile/, владелец 14.11.2026): у каждого из четырёх свои слова заданий.
   Названия и подсказки — с сервера вместе с программой; программа ещё не пришла — из надписей приложения. */
function profileCard(ctx) {
  const info = langData(ctx.lang)?.profiles || {};
  const name = (k) => info[k]?.name || t(`profile.${k}`);
  const current = ctx.settings.profile;
  const hint = h('p', { class: 'faint settings__hint' }, info[current]?.hint || '');
  const id = 'profile-select';
  const select = h('select', { id, class: 'input select__control', 'aria-label': t('profile.title') },
    ...PROFILES.map((k) => h('option', { value: k, selected: k === current }, name(k))));
  select.addEventListener('change', () => {
    settings.update({ profile: select.value });
    hint.textContent = info[select.value]?.hint || '';
    toast({ title: t('profile.saved', { name: name(select.value) }) });
  });
  return h('section', { class: 'card settings__section' },
    h('h2', { class: 'caps settings__heading' }, t('profile.title')),
    h('div', { class: 'field' },
      h('label', { class: 'field__label', for: id }, t('profile.label')),
      h('div', { class: 'select' }, select, svg(icons.chevronRight, 'select__chevron')),
    ),
    hint,
  );
}

/* Данные рождения — с сервера, раз в заход (27.12.2026): в новом браузере поля стояли пустыми, хотя всё записано. Пришли,
   пока человек печатает, — экран подождёт (core/busy.js). */
let birthAt = 0;
function pullBirth(ctx) {
  if (Date.now() - birthAt < 30000) return;
  birthAt = Date.now();
  const show = () => (busy() ? setTimeout(show, 400) : ctx.rerender());
  anketaData.pull().then((changed) => { if (changed) show(); }).catch(() => {});
}

export function render(view, ctx) {
  const s = ctx.settings;
  pullBirth(ctx);

  const name = field({ label: t('settings.name'), placeholder: t('settings.namePh'), value: s.name, maxlength: 40, autocomplete: 'given-name' });
  name.control.addEventListener('change', () => settings.update({ name: name.control.value.trim() }));

  const start = dateField({ label: t('settings.start'), hint: t('settings.startHint'), value: s.startDate || '' });
  start.control.addEventListener('change', () => {
    if (isValidIso(start.control.value)) settings.update({ startDate: start.control.value });
  });

  // Стереть всё — маленькой тихой строкой в самом низу (владелец 12.11.2026: «большая кнопка — прям хочется нажать»)
  const reset = h('button', { type: 'button', class: 'settings__reset' }, t('settings.reset'));
  reset.addEventListener('click', async () => {
    // Раз в жизни — со старта не грузится
    const { eraseAll } = await import('../../erase/erase.js');
    reset.disabled = true;
    if (!await eraseAll()) reset.disabled = false;
  });

  add(view,
    // «Настройка «Я⁺ • Любовь»» (владелец 18.11.2026)
    h('h1', { class: 'screen-title quest-title' }, t('settings.title'), questMark({ quoted: true })),
    /* Порядок — от главного к служебному (владелец 29.11.2026: «сначала фото профиля, потом „Обо мне“ и язык; каждый раздел
       по важности; скачивание на телефон — в самом низу»): я и мои данные → мои отношения → напоминания → вид
       приложения → копия → приложение для телефона и значок на экран. У администратора над всем — выбор части. */
    // Только у администратора — самым первым, над фото (владелец 29.11.2026: «сначала выбрать, какую часть тестировать»);
    // у остальных блока нет (partCard → null)
    partCard(ctx),
    accountCard({ onLogout: ctx.logout, update: updateButton() }),

    h('section', { class: 'card settings__section' },
      h('h2', { class: 'caps settings__heading' }, t('settings.profile')),
      name.node,
      cabinetInfo(), // номер кабинета и кто пригласил (js/cabinet-info/)
      (() => {
        const lang = langSelect(s.lang, (value) => {
          setLang(value);
          settings.update({ lang: value });
        });
        return h('div', { class: 'field' }, h('label', { class: 'field__label', for: lang.id }, t('settings.lang')), lang.node);
      })(),
      (() => {
        const form = anketaData.formOf(ctx.lang);
        return form ? formView(form, { only: ['birth'], get: anketaData.get, set: anketaData.set, open: new Set(), lang: ctx.lang,
          geo: async (q) => (await request(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${ctx.lang}`)).places || [],
          save: anketaData.saveNow }) : null;
      })(),
      start.node,
      h('hr', { class: 'divider' }),
      // Находят ли меня те, кто отправляет анкету (владелец 02.01.2027: «находить можно всех»); то же — у «Кому отправить»
      switchRow({ title: at('send.findable'), hint: at('send.findableHint'), checked: inbox.findable(),
        onChange: (on) => inbox.setFindable(on).catch(() => { toast({ title: at('offline') }); ctx.rerender(); }) }),
    ),

    profileCard(ctx),

    h('a', { class: 'card settings__link', href: '#/love' },
      h('span', { class: 'card__icon' }, svg(icons.heart)),
      h('span', { class: 'settings__link-text' }, t('love.title')),
      svg(icons.chevronRight, 'settings__link-chevron'),
    ),

    h('section', { class: 'card settings__section' },
      h('h2', { class: 'caps settings__heading' }, t('settings.times')),
      timeFields(s.times, (slot, value) => {
        settings.update({ times: { [slot]: value } });
        toast({ title: t('entry.saved') });
      }),
    ),

    h('section', { class: 'card settings__section' },
      h('h2', { class: 'caps settings__heading' }, t('settings.notifications')),
      notificationsBlock(ctx),
      h('hr', { class: 'divider' }),
      switchRow({
        title: t('settings.showTask'),
        hint: t('settings.showTaskHint'),
        checked: s.showTaskInNotice,
        onChange: (on) => settings.update({ showTaskInNotice: on }),
      }),
    ),

    // «Разделы дня» — конструктор: что показывать на «Сегодня» (js/sections/; сюда ведёт шестерёнка в шапке дня)
    sections.settingsBlock(switchRow),

    // Своя кнопка на панели — золотом (владелец 28.11.2026: «отдельно светится»). Не первой: наверху — профиль с фото
    // (владелец 29.11.2026: «кнопка не может быть в самом верху»); рядом с «Разделами дня» — тоже настройка вида.
    // Шестерёнка на кнопке прокручивает сюда сама (shortcut/settings-card.js → reveal)
    shortcutCard(ctx),

    // Копия всего на почту человека и возврат из файла (backup/, 15.11.2026)
    backupCard(),

    // Приложение для телефона — в самом низу (владелец 29.11.2026): виджет и будильник (в браузере — ссылка на
    // приложение) и значок на экран
    nativeCard(),
    installCard(),

    h('p', { class: 'settings__version faint' }, `${t('app.name')} · ${t('settings.version', { v: ctx.version })}`),
    h('div', { class: 'settings__danger' }, reset),
  );
  // Пришли шестерёнкой из шапки дня — сразу к «Разделам дня»
  if (sections.takeFocus()) requestAnimationFrame(() => document.getElementById('day-sections-setup')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
}
