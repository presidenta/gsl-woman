import { h, svg, add } from '../../core/dom.js';
import { t, formatDate, getLang } from '../../core/i18n.js';
import * as goals from '../../goals/goals.js';
import { field } from '../../ui/controls.js';
import { icons } from '../../ui/icons.js';
import { openSheet, closeSheet } from '../../ui/sheet.js';
import { toast } from '../../ui/toast.js';
import { segmented } from '../../ui/controls.js';
import { circleGoals } from '../../circles/goals-view.js';
// Письмо себе в будущее — через год, 5, 10 лет (letters/, 14.11.2026)
import { slotsBody } from '../../letters/letters-view.js';
import { ownBox } from '../../letters/letters.js';
import { lt } from '../../letters/texts.js';
import { photoOf, photo, fixed } from '../../photos/photos.js';
import { plateLink, platePanel } from '../../ui/plate.js';
import * as help from '../../help/help.js';
import { at } from '../../anketa/texts.js';
import { ht } from '../../honest-test/texts.js';
import { partOf } from '../../honest-test/honest.js';
import { surveyLinks } from '../../checks/checks.js'; // анкеты по идеям книг Ольги Валяевой (11.12.2026)
import { surveysOpen } from '../../surveys-order/order.js'; // очередь анкет (11.12.2026)
import { ot } from '../../surveys-order/texts.js';
import { read as readStore } from '../../core/store.js';
import { get as settingsGet } from '../../settings/settings.js';
import { isAdmin } from '../../preview/preview.js';
import { st } from '../../share/texts.js';
import { itemPlate, openPlate } from '../help/help.js';
import { intimLink } from '../intim/intim.js';
import { secretPlate } from '../../secret/secret.js';
import { photoStrip } from '../../media/photo-field.js';
import * as mediaStore from '../../media/photos.js';
import { usedPhotoIds } from '../../media/used.js';
import { goalAudioField, deleteGoalAudio, getGoalAudioMeta } from '../../goals/goal-media.js';
import { formatDuration } from '../../goals/audio.js';
import { draft, setDraft, resetDraft } from '../../goals/draft.js';
import { HORIZONS, horizonOf, hzt } from '../../goals/horizons.js';
import { gate } from '../../locks/gate.js';
import * as locks from '../../locks/data.js';
import { now as syncNow } from '../../sync/sync.js';
import { STX as chartsText } from '../charts/texts.js';
import { sosPlate } from '../../sos/sos.js';
import { kidsPlate } from '../../kids-guide/kids-guide.js'; // «Дети: как говорить и как быть рядом» (01.12.2026) // «Скорая помощь для пары» (29.11.2026)

/* ЭКРАН «ЦЕЛИ»: вкладки «Мои · Пара · Семья» (владелец 13.11.2026: «цели у женщины, если она одна, и цели пары,
   если они вместе; и семьи»). «Мои» — сверху строка «Новая цель» и золотой «+», ниже — цели в работе, внизу —
   «Сбылось» с датами; кружок слева отмечает «сбылось», нажатие на текст открывает правку (данные — js/goals/).
   Под целями — плашки одного вида (ui/plate.js, владелец 15.11.2026: «чтобы не было хаоса»): «Помощь», в самом
   низу — «Письмо себе в будущее» (раскрывается на месте, золотая кнопка не утяжеляет середину экрана).
   «Пара» и «Семья» — общие цели контура (js/circles/goals-view.js).

   С 64 (владелец 15.11.2026: «нелогично — „+“ отдельно, а „здесь будут твои цели“ ниже»): «Мои цели» — ОДНА плашка.
   Слева золотой «+» — сразу раскрывает плашку и ставит курсор в строку новой цели; справа стрелка — раскрыть и
   свернуть. Внутри — строка новой цели, цели в работе и «Сбылось». В карточке цели — текст, описание, фото и голос
   (фото — поле записей media/, голос — перенесён из «Дверей» «Кванта», goals/goal-media.js).

   С 68 (владелец 15.11.2026: «нажимаю плюсик — и нет даже упоминания, что можно добавить; сделай, как на снимке»)
   строка новой цели — как дверь «Кванта»: сверху справа «✓ Готово» (горит, когда цель написана), поле и дискета
   ростом с него, под ними «Записать · Файл · Фото n/3», голос с плеером и снимки. Голос и фото можно добавить ещё до
   дискеты — они лежат в черновике (goals/draft.js) под номером будущей цели. Строка строится один раз и переживает
   перерисовку экрана: идущая запись голоса и набранный текст не обрываются. В карточке цели — тот же ряд, внизу
   «✓ Готово» (сохранить и закрыть). */

let tab = 'mine';
let boxOpen = false; // плашка «Мои цели» раскрыта — переживает перерисовку
let lettersOpen = false; // плашка письма раскрыта — переживает перерисовку («Написать», «Запечатать»)
let composer = null; // строка новой цели: { id, lang, node, input } — одна на черновик

function goalRow(g) {
  const mark = h('button', {
    type: 'button',
    class: `goal__mark${g.done ? ' is-done' : ''}`,
    'aria-label': g.done ? t('goals.undo') : t('goals.done'),
    'aria-pressed': g.done ? 'true' : 'false',
    onclick: () => {
      goals.toggle(g.id);
      if (!g.done) toast({ title: t('goals.congrats') });
    },
  }, svg(icons.check));

  // Есть голос — пометка «🎤 0:12» (длина из базы звука, приходит чуть позже)
  const voice = h('span', { class: 'goal__voice', hidden: true });
  getGoalAudioMeta(g.id).then((m) => {
    if (!m) return;
    voice.textContent = '🎤 ' + (formatDuration(m.durationMs) || t('goals.audio.recName'));
    voice.hidden = false;
  }).catch(() => {});
  const body = h('button', { type: 'button', class: 'goal__body', onclick: () => editGoal(g) },
    h('span', { class: 'goal__text' }, g.text),
    g.note ? h('span', { class: 'goal__note' }, g.note) : null,
    voice,
    g.photos?.length ? photoStrip(g.photos) : null,
    g.done && g.doneAt ? h('span', { class: 'goal__date' }, t('goals.doneOn', { date: formatDate(g.doneAt.slice(0, 10)) })) : null,
  );

  return h('li', { class: `card goal${g.done ? ' goal--done' : ''}` }, mark, body);
}

function editGoal(g) {
  const f = field({ label: t('goals.text'), multiline: true, rows: 3, maxlength: goals.MAX_TEXT, value: g.text });
  const note = field({ label: t('goals.note'), multiline: true, rows: 4, maxlength: goals.MAX_NOTE, value: g.note || '' });
  let photoIds = [...(g.photos || [])];
  // Голос и фото — одним рядом, как у двери «Кванта»; голос ложится на телефон сразу, фото — по «Готово»
  const media = goalAudioField(g.id, { photos: photoIds, onPhotos: (ids) => { photoIds = ids; } });
  // Снимки, которые больше никому не нужны (убрали, не сохранили), — стереть
  const tidy = () => mediaStore.prune(usedPhotoIds()).catch(() => {});

  const ready = h('button', { type: 'button', class: 'goal-ready-btn' }, t('goals.ready'));
  ready.addEventListener('click', () => {
    goals.rename(g.id, f.control.value);
    goals.update(g.id, { note: note.control.value, photos: photoIds });
    media.close();
    closeSheet();
    tidy();
    syncNow();
  });
  const del = h('button', { type: 'button', class: 'btn btn--danger btn--block' }, svg(icons.trash), t('common.delete'));
  del.addEventListener('click', async () => {
    if (!confirm(t('goals.deleteConfirm'))) return;
    await media.close();
    goals.remove(g.id);
    deleteGoalAudio(g.id);
    closeSheet();
    tidy();
  });
  openSheet({
    title: t('goals.edit'),
    content: h('div', { class: 'stack' }, f.node, media.node, note.node, ready, del),
    onClose: () => { media.close(); tidy(); },
  });
  setTimeout(() => f.control.focus(), 300);
}

/* Строка новой цели (как строка двери «Кванта»): «✓ Готово» — поле и дискета — «Записать · Файл · Фото». */
function goalComposer() {
  const d = draft();
  // Сроки — только открытые папки (js/locks/); открылась новая — композер строится заново
  const free = HORIZONS.filter((x) => locks.isOpen(`goal.${x}`));
  const sig = free.join();
  if (composer && composer.id === d.id && composer.lang === getLang() && composer.sig === sig) return composer;
  composer?.media.close();

  const badge = h('span', { class: 'goal-ready', hidden: true }, t('goals.ready'));
  const input = h('input', {
    class: 'input goal-new__input',
    placeholder: t('goals.placeholder'),
    maxlength: goals.MAX_TEXT,
    'aria-label': t('goals.placeholder'),
    enterkeyhint: 'done',
    value: d.text,
  });
  const save = h('button', { type: 'submit', class: 'goal-save', 'aria-label': t('goals.add'), title: t('goals.add') },
    h('span', { class: 'goal-save__ico', 'aria-hidden': 'true' }));
  const paint = () => {
    const has = !!input.value.trim();
    badge.hidden = !has;
    save.disabled = !has;
  };
  input.addEventListener('input', () => { setDraft({ text: input.value }); paint(); });

  const media = goalAudioField(d.id, { photos: d.photos, onPhotos: (ids) => setDraft({ photos: ids }) });
  let horizon = free.includes(d.horizon) ? d.horizon : free[0] || null;
  const chips = h('div', { class: 'kid-chips goal-new__horizons', role: 'radiogroup', 'aria-label': hzt('pick') }, ...free.map((x) => h('button', {
    type: 'button', class: `kid-chip${x === horizon ? ' is-on' : ''}`, role: 'radio', 'aria-checked': String(x === horizon),
    onclick: (e) => {
      horizon = x;
      setDraft({ horizon: x });
      for (const b of chips.children) { b.classList.remove('is-on'); b.setAttribute('aria-checked', 'false'); }
      e.currentTarget.classList.add('is-on');
      e.currentTarget.setAttribute('aria-checked', 'true');
    },
  }, hzt(x))));
  const form = h('form', { class: 'goal-new' },
    h('div', { class: 'goal-new__top' }, h('span', { class: 'caps goal-new__label' }, t('goals.addHint')), badge),
    free.length ? chips : h('p', { class: 'faint' }, hzt('locked')),
    h('div', { class: 'goal-new__head' }, input, save),
    media.node,
    h('p', { class: 'goal-new__hint faint' }, t('goals.composeHint')),
  );
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cur = draft();
    if (!input.value.trim() || !horizon) { input.focus(); return; }
    await media.close(); // идёт запись — сохранить её в цель
    const goal = goals.add(input.value, new Date(), { id: cur.id, photos: cur.photos, horizon });
    if (!goal) { input.focus(); return; }
    boxOpen = true;
    resetDraft();
    composer = null;
    toast({ title: t('goals.saved') });
    syncNow(); // голос и фото — в копию сразу
  });
  paint();
  composer = { id: d.id, lang: getLang(), sig, node: form, input, media };
  return composer;
}

export function render(view, ctx) {
  const tabs = segmented({
    label: t('goals.title'),
    options: ['mine', 'pair', 'family'].map((k) => ({ value: k, label: t(`us.goals.${k}`) })),
    value: tab,
    onChange: (v) => { tab = v; ctx.rerender(); },
  });
  if (tab !== 'mine') {
    // Фото цели пары / семьи — лентой во всю ширину (js/photos/: goals.pair, goals.family)
    add(view, h('h1', { class: 'screen-title' }, t('goals.title')), tabs, photoOf(`goals.${tab}`, 'photo--hero'), circleGoals(tab));
    return;
  }
  const list = goals.all();
  const open = list.filter((g) => !g.done);
  const done = list.filter((g) => g.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));

  const { node: form, input } = goalComposer();

  add(view,
    h('h1', { class: 'screen-title' }, t('goals.title')),
    tabs,
    h('p', { class: 'screen-lead' }, t('goals.lead')),
    photoOf('goals.mine', 'photo--hero'), // мечта вместе: лайнер, дом на колёсах, доска мечты, купола — лентой (js/photos/)
    goalsBox({ list, open, done, form, input }),
    redFlagPlate(),
    sosPlate(ctx.lang), // «Скорая помощь для пары» — сразу под «Красным флагом» (js/sos/)
    meetPlate(ctx),
    // «Вопросы» — двумя разделами (с 177, владелец 23.11.2026): первое свидание и для пары
    helpPlate('date'),
    helpPlate('pair'),
    // «Анкеты» — свой раздел рядом с «Вопросами» (с 176, владелец 22.11.2026: «вопросы отдельно, для обсуждения, а
    // анкеты — отдельный пункт… и вынести в артефакты»); раскрывается прямо здесь
    surveysPlate(ctx),
    complimentsPlate(ctx),
    // «Дети» — всё о детях в одном месте: книга, кабинет, «Скорая помощь», карты и слова автора (js/kids-guide/, 01.12.2026)
    kidsPlate(ctx),
    archivePlate(),
    // «Карты рождения» (#/charts, 26.11.2026): Пифагор, Матрица Ладини, Human Design — для себя, партнёра, детей
    plateLink({ href: '#/charts', icon: icons.natal, title: chartsText().title, lead: chartsText().tileLead }), // надписи на трёх языках (218)
    // «Секретные материалы» — главы книги о чакрах (js/secret/): с 172 здесь, а не в «Тайном архиве» (владелец 22.11.2026:
    // «две книжки одинаковых в одном разделе — нелогично»; целиком книга — в архиве)
    keep(secretPlate(ctx), 'secret'),
    // «Если постучишь в мою тайную дверь» — раздел 18+ (#/intim): с 161 здесь, под «Тайным архивом» (владелец 22.11.2026)
    intimLink(ctx.lang),
    lettersPlate(ctx),
  );
}

/* Папка срока: цели этого срока. Пустая — подпись папки и «пока пусто» не нужны: только заголовок. */
const openHorizons = new Set();
function horizonFolder(x, list) {
  const node = h('details', { class: 'help__folder goals__horizon' },
    h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, hzt(x)),
      list.length ? h('span', { class: 'help__count' }, String(list.length)) : null),
    h('div', { class: 'help__folder-body' }, list.length ? h('ul', { class: 'goals__list' }, ...list.map(goalRow)) : null));
  node.open = openHorizons.has(x) || list.length > 0;
  node.addEventListener('toggle', () => (node.open ? openHorizons.add(x) : openHorizons.delete(x)));
  return node;
}

/* Одна плашка «Мои цели»: «+» слева — раскрыть и сразу писать; стрелка справа — раскрыть и свернуть. */
function goalsBox({ list, open, done, form, input }) {
  const body = h('div', { class: 'plate__body goals-box__body' },
    form,
    // Папки по срокам, у каждой свой замок (сборка 284, js/goals/horizons.js, js/locks/)
    ...HORIZONS.map((x) => gate(`goal.${x}`, () => horizonFolder(x, open.filter((g) => horizonOf(g) === x)), hzt(x))),
    done.length ? h('h2', { class: 'caps goals__heading' }, t('goals.doneTitle'), h('span', { class: 'goals__count' }, String(done.length))) : null,
    done.length ? h('ul', { class: 'goals__list' }, ...done.map(goalRow)) : null,
  );
  const box = h('section', { class: `card plate plate--panel goals-box${boxOpen ? ' is-open' : ''}` });
  const setOpen = (v) => {
    boxOpen = v;
    box.classList.toggle('is-open', v);
    toggle.setAttribute('aria-expanded', String(v));
    body.hidden = !v;
  };
  const plus = h('button', {
    type: 'button',
    class: 'plate__icon goals-box__plus',
    'aria-label': t('goals.add'),
    onclick: () => { setOpen(true); setTimeout(() => input.focus(), 50); },
  }, svg(icons.plus));
  const toggle = h('button', { type: 'button', class: 'goals-box__toggle', onclick: () => setOpen(!boxOpen) },
    h('span', { class: 'plate__text' },
      h('span', { class: 'plate__title' }, list.length ? t('goals.boxTitle') : t('goals.emptyTitle')),
      h('span', { class: 'plate__lead' }, list.length ? t('goals.boxCount', { open: open.length, done: done.length }) : t('goals.boxEmpty')),
    ),
    h('span', { class: 'plate__arrow', 'aria-hidden': 'true' }, svg(icons.chevronRight)),
  );
  box.append(h('div', { class: 'plate__head goals-box__head' }, plus, toggle), body);
  setOpen(boxOpen);
  return box;
}

/* «АРТЕФАКТЫ» (было «Цели», владелец 15.11.2026: «у нас всё как игра — артефакты»). Порядок: «Мои цели» →
   «Красный флаг — Оценивать запрещено» (кружок как у всех, флаг красный, запрет — красным через черточку) →
   «Первое свидание» → «Вопросы» (бывшая «Помощь») → «Комплименты» (раскрываются на месте) → «Библиотека» → письмо. */
function redFlagPlate() {
  return plateLink({
    href: '#/redflag',
    cls: 'plate--red',
    icon: icons.flag,
    title: [t('redflag.title'), h('span', { class: 'plate__ban' }, ` — ${t('redflag.ban')}`)],
  });
}

function meetPlate(ctx) {
  return plateLink({ href: '#/meet', icon: icons.hearts, title: t('help.meetTitle'), lead: help.content(ctx.lang)?.meetLead });
}

function helpPlate(scene) {
  // Свой значок у каждой: первое свидание — облачко с вопросом, для пары — два облачка (владелец 27.11.2026)
  return plateLink({ href: `#/help?${scene}`, icon: scene === 'pair' ? icons.chats : icons.chatAsk, title: t(`help.${scene}Title`), lead: t(`help.${scene}Lead`) });
}

// Комплименты — те же, что были в «Помощи»; плашка раскрывается прямо здесь (itemPlate из screens/help/)
function complimentsPlate(ctx) {
  const item = help.content(ctx.lang)?.items.find((i) => i.key === 'compliments');
  return item ? itemPlate({ ...item, lead: t('complimentsPlate.lead') }, ctx, null) : null;
}

/* ОЧЕРЕДЬ АНКЕТ (js/surveys-order/, владелец 11.12.2026: «перегруз — человек теряется; открыты 1–3 топовые, остальные
   открываются по прохождению недели»). Открытые — по порядку своей части; ниже одна строка: какая следующая и сколько
   дней этой недели уже есть. Начатая анкета остаётся открытой; администратор видит всё. */
function surveysUsed(id) {
  if (id === 'anketa') return Object.keys(readStore('anketa', null)?.answers || {}).length > 0;
  if (id === 'honest') return Object.keys(readStore('anketa', null)?.answers || {}).some((k) => k.startsWith('exchange.'));
  if (id === 'chakra') return readStore('chakra-test', null) != null;
  if (id === 'love') return readStore('love', null) != null;
  return Boolean(readStore('checks', {})?.[id]);
}

function surveysPlate(ctx) {
  const item = help.content(ctx.lang)?.items.find((i) => i.key === 'surveys');
  if (!item) return null;
  const part = partOf(ctx);
  const s = settingsGet();
  const order = surveysOpen({
    part, profile: s.profile, entries: readStore('entries', []), startIso: s.startDate, used: surveysUsed, admin: isAdmin(),
  });
  const link = (href, icon, title, lead) => h('a', { class: 'help__folder surveys__link', href },
    h('span', { class: 'help__folder-summary' }, svg(icon, 'help__chevron'),
      h('span', { class: 'help__folder-title' }, title, lead ? h('span', { class: 'faint anketa-person__note' }, lead) : null),
      svg(icons.chevronRight, 'surveys__arrow')));
  // «Карты рождения и языки любви» — короткая анкета по ссылке, под ней — ответы (js/share/, 01.12.2026)
  const about = [link('#/about', icons.natal, st('title'), st('plateLead')), link('#/about?result', icons.chats, st('answersTitle'), st('answersLinkLead'))];
  // «Единая анкета партнёра» (26.11.2026) и сразу под ней «Наш итог» — итоги, а не анкета
  const anketa = [link('#/anketa', icons.check, at('plateTitle')), link('#/anketa?result', icons.chats, at('resultsTitle'), at('resultsLinkLead'))];
  const honest = [link('#/honest', icons.heart, ht('title', part))]; // «Честный тест» (01.12.2026)
  const love = [link('#/love', icons.heart, t('help.loveLink'))]; // «Пять языков любви» — свой экран (23.11.2026)
  const bookList = surveyLinks(part); // анкеты по идеям книг Ольги Валяевой (js/checks/)
  const books = Object.fromEntries(bookList.map((n) => [n.id, [n.node]]));
  const chakra = item.groups.filter((g) => g.check); // «Чек-лист: 7 чакр в паре» — группа с сервера
  const nodes = { love, anketa, honest, about, ...books };
  const titles = { love: t('help.loveLink'), anketa: at('plateTitle'), honest: ht('title', part), about: st('title'), chakra: chakra[0]?.title || '',
    ...Object.fromEntries(bookList.map((n) => [n.id, n.title])) };
  const before = order.order.filter((id) => order.open.has(id) && nodes[id]).flatMap((id) => nodes[id]);
  const rest = order.order.filter((id) => !order.open.has(id)).length;
  const next = order.next ? h('p', { class: 'faint surveys-next' }, ot('next', { title: titles[order.next], now: order.now, need: order.need }),
    rest > 1 ? h('br') : null, rest > 1 ? ot('more', { n: rest }) : null) : null;
  const openCount = before.length - (order.open.has('about') ? 1 : 0) - (order.open.has('anketa') ? 1 : 0); // «ответы» — итоги, не анкеты
  return itemPlate({ ...item, groups: order.open.has('chakra') ? item.groups : item.groups.filter((g) => !g.check) }, ctx, null, {
    photo: photo(fixed('surveys', 0)),
    before,
    extra: next ? [next] : [],
    extraCount: openCount, // «Чек-лист: 7 чакр» считает сама плашка — по группам
  });
}

function archivePlate() {
  return plateLink({ href: '#/archive', icon: icons.archive, title: t('archive.title'), lead: t('archive.lead') });
}

function lettersPlate(ctx) {
  const node = platePanel({
    icon: icons.mail,
    title: lt('title'),
    open: lettersOpen,
    // Фото «пишет в блокноте» слева, вступление обтекает (js/photos/: letters.<часть>)
    cls: 'has-photo',
    body: ((nodes) => [h('div', { class: 'has-photo' }, photoOf('letters'), nodes[0]), ...nodes.slice(1)])(
      slotsBody(ownBox, { rerender: () => { lettersOpen = true; ctx.rerender(); } })), // пять писем со своими замками (284)
  });
  node.addEventListener('toggle', () => { lettersOpen = node.open; });
  node.dataset.plate = 'letters'; // «Моя кнопка» → «Письмо себе в будущее»
  return node;
}

/* «Моя кнопка» (239–240): #/goals?tab=pair | family — цели пары или семьи; #/goals?open=<плашка> — плашка раскрыта и
   видна сразу (анкеты, комплименты — через openPlate «Помощи»; секретные материалы, письмо — свои флаги). */
let secretOpen = false;
const keep = (node, id) => {
  if (!node) return null;
  node.dataset.plate = id;
  if (id === 'secret' && secretOpen) node.open = true;
  node.addEventListener('toggle', () => { if (id === 'secret') secretOpen = node.open; });
  return node;
};

export function onEnter() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (['mine', 'pair', 'family'].includes(q.get('tab'))) tab = q.get('tab');
  const key = q.get('open');
  if (!key) return;
  tab = 'mine'; // плашки — на вкладке «Мои»
  if (key === 'secret') secretOpen = true;
  if (key === 'letters') lettersOpen = true;
  // «Пять путей к сердцу ребёнка» — внутри плашки «Дети»: раскрыть и её
  if (key === 'kidsheart') openPlate('kids');
  openPlate(key);
}
