import { h, add } from '../../core/dom.js';
import * as people from '../../charts/people.js';
import * as anketa from '../../anketa/data.js';
import { pythagorasCard, pairPythCard } from '../../charts/pythagoras/view.js';
import { matrixCard, pairCard } from '../../charts/matrix/view.js';
import { hdCard, pairHdCard } from '../../charts/hd/view.js';
import { platePanel } from '../../ui/plate.js';
import { icons } from '../../ui/icons.js';
import { STX, SETS } from './texts.js'; // надписи на трёх языках (218)
import { gate } from '../../locks/gate.js';
import { chartReady } from '../../library/charts.js';
import { laterText } from '../../later/view.js';
import * as locks from '../../locks/data.js';
// Партнёр из связанной пары — сам в разделе «Пара», его данные — из его анкеты (js/together/, владелец 04.12.2026)
import { chartsPartner } from '../../together/share.js';
import { gt } from '../../together/texts.js';
import { liveInto } from '../../ui/live.js';
import { dateField } from '../../date-field/date-field.js';
import { placeInput } from '../../anketa/form.js'; // город из списка, как в анкете (24.12.2026)
import { request } from '../../account/session.js';

/* Каждая карта — плашкой со стрелкой (владелец 27.11.2026: «три раздела, каждый открыть по потребности»): заголовок карточки
   становится названием плашки, остальное — внутри. Раскрытые помнятся между перерисовками. */
const opened = new Set();
function fold(id, icon, card, rename = null) {
  if (!card) return null;
  const title = card.querySelector('.card__title');
  const name = rename || title?.textContent || '';
  title?.remove();
  const node = platePanel({ icon, title: name, body: [...card.childNodes], open: opened.has(id) });
  node.addEventListener('toggle', () => (node.open ? opened.add(id) : opened.delete(id)));
  return node;
}

/* ЭКРАН «РАЗБОР ПО ДАТЕ РОЖДЕНИЯ» (#/charts) — отдельный раздел, не анкета (владелец 26.11.2026).
   Микроархитектура (владелец 27.11.2026): папки-разделы — Пара, Друзья, Бизнес, Родные, Дети, Другие; в папке — люди
   (имя и дата рождения) и «＋ Добавить»; нажали на человека — открывается полный разбор: три его карты и три карты
   союза с рисунком (квадрат, матрица, бодиграф двоих). У каждого человека — крестик с подтверждением удаления.
   Чей разбор открыт — в адресе: #/charts — список разделов, #/charts?who=me | pair | id — разбор человека (27.12.2026).
   Поэтому страница, открытая заново, показывает того же человека, а системная «назад» возвращает к списку. */
const chosen = () => new URLSearchParams(location.hash.split('?')[1] || '').get('who');
let editing = null; // id человека, чья строка открыта на правку (карандаш ✎), — 25.12.2026
const GROUP_ICONS = { partner: icons.heart, friend: icons.chats, business: icons.goals, family: icons.home, child: icons.sun, other: icons.sparkle };

function me(S) {
  return { id: 'me', name: S.me, date: anketa.get('birth.date') || '', time: anketa.get('birth.time') || '', city: anketa.get('birth.city') || null };
}

const go = (id) => { location.hash = id ? `#/charts?who=${id}` : '#/charts'; };

function askRemove(S, p) {
  if (!confirm(S.removeAsk.replace('{name}', p.name))) return;
  people.remove(p.id);
  go(null);
}

const editBtn = (ctx, S, p) => h('button', { type: 'button', class: 'charts__del charts__edit', 'aria-label': S.edit, title: S.edit, 'aria-expanded': String(editing === p.id),
  onclick: () => { editing = editing === p.id ? null : p.id; ctx.rerender(); } }, '✎');

const delBtn = (S, p) => h('button', { type: 'button', class: 'charts__del', 'aria-label': S.remove, title: S.remove, onclick: () => askRemove(S, p) }, '✕');

/** Строка человека: имя и дата — открыть разбор; карандаш — поправить; крестик — удалить (с подтверждением).
    У «я» и партнёра из пары ни карандаша, ни крестика: их данные — из анкеты. */
function personRow(ctx, S, p) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.date || '');
  return h('div', { class: 'charts__person' },
    h('button', { type: 'button', class: 'charts__open', onclick: () => go(p.id) },
      h('b', {}, p.id === 'me' ? S.me : p.name), h('span', { class: 'faint' }, d ? `${d[3]}.${d[2]}.${d[1]}` : S.noDate),
      p.fromPair ? h('span', { class: 'faint anketa-person__note' }, gt('charts.fromPair')) : null),
    p.id === 'me' || p.fromPair ? null : editBtn(ctx, S, p),
    p.id === 'me' || p.fromPair ? null : delBtn(S, p));
}

/** Все люди: партнёр из пары — первым, потом добавленные руками. */
const everyone = () => [chartsPartner(), ...people.list()].filter(Boolean);

/* Подпись «без имени» на любом языке — в поле правки не подставляем, там пусто и видно подсказку «Имя». */
const NO_NAMES = new Set(['—', ...['ru', 'ua', 'en'].map((l) => SETS[l].noName)]);

/** Поля человека — одни и те же для «＋ Добавить» и для правки (✎). was — запись, которую правят; onSave(данные). */
function personFields(ctx, S, was, saveText, onSave) {
  const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : ['Europe/Kyiv'];
  const wasCity = was && was.city && typeof was.city === 'object' ? was.city : null;
  const zone = wasCity?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const name = h('input', { class: 'input', placeholder: S.name, maxlength: '40', value: was && !NO_NAMES.has(was.name) ? was.name : '' });
  const date = dateField(was?.date || ''); // руками или число → месяц → год (18.12.2026)
  const time = h('input', { class: 'input', type: 'time', value: was?.time || '' });
  const tz = h('select', { class: 'input' }, ...zones.map((z) => h('option', { value: z, selected: z === zone }, z)));
  if (![...tz.options].some((o) => o.value === zone)) { tz.append(h('option', { value: zone }, zone)); tz.value = zone; }
  /* Город — из списка с сервера, как в анкете (владелец 24.12.2026: «почему город не выбирается… не показывает координаты»).
     Выбрали из списка — координаты и часовой пояс города; пояса нет среди браузерных (Europe/Kyiv при Europe/Kiev) — добавляем.
     Прежний город: выбранный из списка (с координатами) — как есть, введённый руками — текстом. */
  let place = wasCity ? (typeof wasCity.lat === 'number' ? wasCity : wasCity.text || undefined) : (typeof was?.city === 'string' ? was.city : undefined);
  const city = placeInput({
    value: place, lang: ctx.lang,
    geo: async (q) => (await request(`/api/geo/places?q=${encodeURIComponent(q)}&lang=${ctx.lang}`)).places || [],
    set: (v) => {
      place = v;
      if (!v || typeof v !== 'object' || !v.tz) return;
      if (![...tz.options].some((o) => o.value === v.tz)) tz.append(h('option', { value: v.tz }, v.tz));
      tz.value = v.tz;
    },
  });
  const save = h('button', { type: 'button', class: 'btn btn--gold' }, saveText);
  save.addEventListener('click', () => {
    if (!date.value) { date.focus(); return; }
    const where = place && typeof place === 'object' ? { ...place, tz: tz.value } : { text: place || '', tz: tz.value };
    onSave({ name: name.value, noName: S.noName, date: date.value, time: time.value, city: where });
  });
  return [name,
    h('label', { class: 'field__label' }, S.date), date,
    h('label', { class: 'field__label' }, S.time), time,
    h('label', { class: 'field__label' }, S.city), ...city, h('label', { class: 'field__label' }, S.tz), tz, save];
}

/** Добавление в раздел: роль человека = раздел, где нажали «＋ Добавить». */
function addForm(ctx, S, role) {
  const fields = personFields(ctx, S, null, S.addBtn, (d) => go(people.add({ ...d, role }).id));
  return h('details', { class: 'help__folder' },
    h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, S.add)),
    h('div', { class: 'help__folder-body charts__form' }, ...fields));
}

/** Правка под строкой человека (✎): те же поля, уже заполненные, и «Раздел» — перенести человека в другую папку
    (владелец 25.12.2026: «из пары в друзья или в любой другой раздел», чтобы в паре остался один). Сохранили — форма
    закрывается, человек — в выбранном разделе, его папка раскрыта. */
function editForm(ctx, S, p) {
  const close = () => { editing = null; ctx.rerender(); };
  const group = h('select', { class: 'input charts__group' },
    ...people.ROLES.map((g) => h('option', { value: g, selected: g === (p.role || 'other') }, S.groups[g])));
  const fields = personFields(ctx, S, p, S.saveBtn, (d) => {
    people.update(p.id, { ...d, role: group.value });
    opened.add(`g-${group.value}`);
    close();
  });
  return h('div', { class: 'charts__form charts__edit-form' }, ...fields.slice(0, -1),
    h('label', { class: 'field__label' }, S.group), group, fields.at(-1),
    h('button', { type: 'button', class: 'link-btn' , onclick: close }, S.cancel));
}

/** Список: «Я» и шесть папок-разделов с людьми. */
function listView(view, ctx, S, mine) {
  const all = everyone();
  add(view,
    h('h1', { class: 'screen-title' }, S.title),
    h('p', { class: 'caps charts__sub' }, S.sub),
    h('p', { class: 'help__intro' }, S.intro),
    h('section', { class: 'card charts__people' }, personRow(ctx, S, mine)),
    ...people.ROLES.map((g) => {
      const list = all.filter((p) => (p.role || 'other') === g);
      const node = platePanel({
        icon: GROUP_ICONS[g], title: S.groups[g], chip: list.length ? String(list.length) : null, open: opened.has(`g-${g}`),
        body: [...(list.length ? list.flatMap((p) => [personRow(ctx, S, p), editing === p.id && !p.fromPair ? editForm(ctx, S, p) : null].filter(Boolean)) : [h('p', { class: 'faint' }, S.empty)]), addForm(ctx, S, g)],
      });
      node.addEventListener('toggle', () => (node.open ? opened.add(`g-${g}`) : opened.delete(`g-${g}`)));
      return node;
    }));
}

/** Разбор одного человека: его три карты и, если это не «я», три карты союза. */
function personView(view, ctx, S, mine, cur) {
  const cap = S.calcBy + people.dataLine(cur, S.noDate);
  const pairCap = `${S.calcBy}${people.dataLine(mine, S.noDate)} + ${people.dataLine(cur, S.noDate)}`;
  const withWho = S.with[cur.role] || S.with.other;
  const isMe = cur.id === 'me';
  const pair = !isMe && mine.date;
  add(view,
    h('button', { type: 'button', class: 'link-btn charts__back', onclick: () => go(null) }, S.back),
    h('div', { class: 'charts__head' }, h('h1', { class: 'screen-title' }, isMe ? S.me : cur.name), isMe || cur.fromPair ? null : delBtn(S, cur)),
    h('p', { class: 'caps charts__sub' }, isMe ? S.sub : S.groups[cur.role] || S.groups.other),
    // своих данных нет — ни своих карт, ни карт союза: ссылка в настройки
    !mine.date ? h('p', { class: 'faint' }, h('a', { href: '#/settings' }, S.enterData), S.enterDataTail) : null,
    cur.fromPair && !cur.date ? h('p', { class: 'faint' }, gt('charts.waitTheirs', { name: cur.name })) : null,
    ...(cur.date ? [
      // Каждая расшифровка — под своим замком: три личные и три «в паре» (владелец 02.12.2026; js/locks/)
      card('pyth', () => fold('pyth', icons.check, pythagorasCard(cur.date, cap))),
      card('matrix', () => fold('matrix', icons.sparkle, matrixCard(cur.date, cap))),
      card('hd', () => fold('hd', icons.crown, hdCard({ date: cur.date, time: cur.time, city: cur.city, caption: cap }))),
      // Союз двоих — три карты, у каждой рисунок того, что получилось вместе (владелец 27.11.2026)
      pair ? card('pyth-pair', () => fold('pairPyth', icons.heart, pairPythCard(mine.date, cur.date, pairCap, [S.me, cur.name]), `${S.pairPyth} ${withWho}`)) : null,
      pair ? card('matrix-pair', () => fold('pair', icons.heart, pairCard(mine.date, cur.date, pairCap), `${S.pairMatrix} ${withWho}`)) : null,
      pair ? card('hd-pair', () => fold('pairHd', icons.heart, pairHdCard(mine, cur, pairCap, [S.me, cur.name]), `${S.pairHd} ${withWho}`)) : null,
    ] : []));
}

/* Карта — когда пришла её расшифровка (js/library/): замок только что открыли или нет связи — строка вместо карты. */
const card = (id, make) => gate(`charts.${id}`, () => (chartReady(id) ? make() : h('p', { class: 'faint' }, laterText('card'))));

const LOCKS = ['pyth', 'matrix', 'hd', 'pyth-pair', 'matrix-pair', 'hd-pair'].map((k) => `charts.${k}`);

/* Экран целиком — живой блок (ui/live.js): данные партнёра приходят из пары сами, сообщения пары — в любую минуту. Первая
   функция — всё, что экран показывает; пока это то же самое, он не трогается, что бы ни пришло с сервера. */
export function render(view, ctx) {
  const now = () => {
    const mine = me(STX());
    const all = everyone();
    const id = chosen();
    // Человека нет (удалён или данные пары ещё не пришли) — список; придут — откроется его разбор
    return { mine, all, cur: id === 'me' ? mine : all.find((p) => p.id === id) || null };
  };
  liveInto(view, () => {
    const { mine, all, cur } = now();
    return { mine, shown: cur || all, locks: cur ? [locks.keys(), ...LOCKS.map((k) => [locks.isOpen(k), locks.titleOf(k), chartReady(k.slice(7))])] : null };
  }, (box) => {
    const S = STX();
    const { mine, cur } = now();
    if (cur) personView(box, ctx, S, mine, cur);
    else listView(box, ctx, S, mine);
  });
}
