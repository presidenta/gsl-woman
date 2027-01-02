import { h, svg, mount } from './core/dom.js';
import { t, setLang } from './core/i18n.js';
import { subscribe, track, untracked } from './core/store.js';
import { live as liveBlock, watching } from './ui/live.js'; // кусок экрана, который обновляется сам, когда меняются его данные
import { busy } from './core/busy.js'; // занят ли человек экраном: печатает, листает, выделяет (core/busy.js)
import * as backup from './backup/index.js';
import { isoDate, programDay } from './core/dates.js';
import * as photos from './photos/photos.js';
import * as router from './core/router.js';
import * as pace from './pace/pace.js';
import * as cycle from './cycle/cycle.js';
// «Общие анкеты» пары: своё (рождение, языки любви, чакры) — в пару (js/together/, 04.12.2026)
import * as together from './together/share.js';
import * as anketaData from './anketa/data.js'; // свои данные рождения — с сервера сразу при открытии (398)
import * as locks from './locks/data.js'; // ключи и замки (js/locks/, 02.12.2026)
import { headerButton as keysButton, openKeys } from './locks/keys.js';
import { recommended } from './locks/recommend.js';
import * as news from './news/news.js'; // новости: что открылось, новое в приложении (js/news/, 02.12.2026)
// Каталоги детского кабинета на языке приложения (kids/l10n.js, 17.11.2026)
import './kids/l10n.js';
import * as push from './push/push.js';
import { register as registerWorker, atHome, renewFor } from './core/updates.js';
import * as settings from './settings/settings.js';
import * as journal from './journal/journal.js';
import * as account from './account/session.js';
import * as access from './access/access.js';
import * as sync from './sync/sync.js';
import * as native from './native/native.js';
import * as program from './program/source.js';
import { guard } from './library/guard.js';
import * as library from './library/library.js'; // книги, карты, анкеты — с сервера (31.12.2026)
import * as reminders from './reminders/local.js';
import * as remindServer from './reminders/server.js';
import * as sound from './ui/tick.js';
import { isOpen as sheetOpen } from './ui/sheet.js';
import { toast } from './ui/toast.js';
import { icons } from './ui/icons.js';
import * as today from './screens/today/today.js';
import * as journalScreen from './screens/journal/journal.js';
import * as path from './screens/path/path.js';
import * as settingsScreen from './screens/settings/settings.js';
import * as onboarding from './screens/onboarding/onboarding.js';
import * as relations from './screens/onboarding/relations.js'; // «Мои отношения»: выбор обязателен (28.12.2026)
import { takeJoinLink, pendingJoin } from './join-link/join-link.js';
import * as login from './screens/login/login.js';
import * as genderScreen from './screens/gender/gender.js';
import * as side from './side/side.js';
import * as goalsScreen from './screens/goals/goals.js';
import * as loveScreen from './screens/love/love.js';
import * as meetScreen from './screens/meet/meet.js';
import * as searchScreen from './screens/search/search.js';
import * as helpScreen from './screens/help/help.js';
import * as redflagScreen from './screens/redflag/redflag.js';
import * as sosScreen from './sos/sos.js'; // «Скорая помощь для пары» (29.11.2026)
import * as intimScreen from './screens/intim/intim.js'; // «Интим 18⁺» (js/intim/, 21.11.2026)
import * as usScreen from './screens/us/us.js';
import * as later from './later/later.js'; // «Тайный архив» и «Разбор» — когда их открыли (28.12.2026)
import { laterView } from './later/view.js';
import { again, fine } from './later/again.js';
import * as anketaScreen from './screens/anketa/anketa.js'; // «Единая анкета партнёра» (js/anketa/, 26.11.2026)
import { takeInviteLink, pendingInvite } from './anketa/invite-link.js';
import * as anketaInbox from './anketa/inbox.js'; // «Тебе прислали анкету» — поверх любого экрана (02.01.2027)
import { at as anketaText } from './anketa/texts.js';
import * as dealScreen from './screens/anketa/second.js'; // «Честный тест» — вторая анкета (28.12.2026)
import * as checkScreen from './checks/checks.js'; // анкеты по идеям книг Ольги Валяевой (js/checks/, 11.12.2026)
import * as aboutScreen from './share/screen.js'; // «Карты рождения и языки любви» по ссылке (js/share/, 01.12.2026)
import * as circles from './circles/circles.js';
import * as live from './live/live.js';
import * as shortcut from './shortcut/shortcut.js'; // своя кнопка на панели (239)
import * as listen from './listen/listen.js'; // «Слушать»: телефон читает книги вслух (250)
import * as foldEnd from './fold-end/fold-end.js'; // конец раздела: черта и «Свернуть» внизу раскрытого (254)
import * as keepOpen from './keep-open/keep-open.js'; // раскрытое остаётся раскрытым при перерисовке (29.11.2026)
import { watchHabits } from './circles/goals-model.js';
// Детский кабинет: телефон ребёнка или его дела ждут родителя — красная точка на «Мы» (kids/alerts.js)
import { kidAlerts } from './kids/alerts.js';
import { identity } from './account/avatar.js';
import { exitLine, ticketLink } from './main-menu/main-menu.js';
import { brand as brandMark } from './ui/brand.js';
import * as install from './install/install.js';
import * as media from './media/photos.js';
import * as preview from './preview/preview.js';
import { usedPhotoIds } from './media/used.js';
import * as stay from './stay/stay.js'; // телефон: движение от края не уводит из приложения (29.12.2026)
import { questMark } from './quest/quest.js';

/* ВХОД В ПРИЛОЖЕНИЕ: каркас (шапка, область экрана, нижняя панель), маршруты, перерисовка при
   изменениях, напоминания и работник. Экраны ничего не знают друг о друге: каждый получает ctx —
   свежие настройки, записи и день программы — и рисует себя в отведённое место.

   Порядок ворот: вход аккаунтом «Кванта» → «Кто ты?» (пол, один раз — GSL (W+M)⁺, side/) → программа своей
   части с его сервера (один раз, потом с телефона) → первый вход (имя, старт, время) → экраны. Без входа
   приложение не показывает ничего из программы.

   Часть приложения — женская или мужская — по полу из сессии (side/side.js): цвет, тексты, программа, адреса
   синхронизации и фото. Сменилась (выбрал пол, администратор переключил, администратор «Кванта» поменял пол) —
   своя программа загружается заново, данные телефона сверяются со своей частью на сервере (sync/).

   Добавить экран: папка в js/screens/, строка router.define и при желании пункт в NAV. */

const VERSION = globalThis.GSL_VERSION || 'dev';

const NAV = [
  { route: 'today', icon: icons.today },
  // Своя кнопка (js/shortcut/, 239; было «В разработке», ещё раньше «Неделя» — владелец 28.11.2026: «Неделю» точно не
  // нужно): что она открывает, человек выбирает сам
  { placeholder: true },
  { route: 'goals', icon: icons.goals },
  { route: 'journal', icon: icons.journal },
  { route: 'path', icon: icons.path },
];

router.define('today', today);
router.define('journal', journalScreen);
router.define('path', path);
router.define('goals', goalsScreen);
router.define('settings', settingsScreen);
router.define('love', loveScreen);
router.define('meet', meetScreen);
router.define('search', searchScreen);
router.define('help', helpScreen);
const archiveScreen = later.screen('archive');
const chartsScreen = later.screen('charts'); // «Карты рождения» (js/charts/, 26.11.2026)
router.define('archive', archiveScreen);
router.define('redflag', redflagScreen);
router.define('sos', sosScreen);
router.define('intim', intimScreen);
router.define('us', usScreen);
router.define('anketa', anketaScreen);
router.define('deal', dealScreen);
router.define('honest', dealScreen); // прежний адрес теста — та же анкета
router.define('check', checkScreen);
router.define('about', aboutScreen);
router.define('charts', chartsScreen);

const root = document.getElementById('app');
let shell = null;
let lastIso = isoDate();
let pending = false;
// Экран входа: form — логин и пароль (message — почему просим снова), failed — программа не пришла
let gate = { mode: 'form', message: '' };

function context() {
  // Пара идёт день в день: вошедший в пару берёт дату старта того, кто её создал (js/pace/)
  // Это действия, а не чтение для экрана: они сами пишут в хранилище (и тем будят экран, если что-то изменилось),
  // поэтому их чтение не записывается в список того, что показывает экран (core/store.js: untracked)
  untracked(() => {
    pace.apply();
    // Календарь цикла (js/cycle/): у женщины в паре — копия её дней в паре; кружок в шапке — сегодняшнее число
    cycle.share();
    cycle.syncEvents(); // праздники и дни рождения: свои и общие пары
    if (access.isOpen()) anketaData.ensure(scheduleQuietDraw);
    together.share();
    cycle.paint();
  });
  const s = settings.get();
  const todayIso = isoDate();
  // Листаемый стрелками день (js/preview/): у администратора — любой, у человека — 7 дней назад, на «Сегодня»
  const day = preview.dayFor(s.startDate ? programDay(s.startDate, todayIso) : 0, router.currentRoute() || router.routeName());
  photos.useDay(day); // фото мест идут по этому дню: листаешь дни — меняются и фото (js/photos/)
  return {
    settings: s,
    entries: journal.all(),
    todayIso,
    day,
    realDay: s.startDate ? programDay(s.startDate, todayIso) : 0,
    lang: s.lang,
    version: VERSION,
    account: account.current(),
    logout,
    // Администратор смотрит другую часть (настройки): свой пол он меняет сам (сервер — gsl/gender.js)
    switchSide: chooseGender,
    rerender: draw,
    go: router.go,
  };
}

/* Откуда пришёл (владелец 14.11.2026: «назад» есть везде и ведёт туда, откуда пришёл — из «Знакомства» в «Помощь»,
   из «Языков любви» в «Настройки»). Последние экраны по порядку; перерисовка того же экрана ничего не добавляет. */
const trail = [];
function noteRoute(name) {
  guard(name); // книги и карты: без выделения и копирования
  if (trail[trail.length - 1] !== name) trail.push(name);
  if (trail.length > 30) trail.shift();
}
function goBack() {
  trail.pop();
  router.go(trail.pop() || 'today');
}

function buildShell() {
  const back = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('common.back'), onclick: goBack }, svg(icons.back));
  const gear = h('a', { class: 'icon-btn', href: '#/settings', 'aria-label': t('common.settings') }, svg(icons.gear));
  // «Мы» — пара и семья (circles/): красная точка — есть новое сообщение
  const us = h('a', { class: 'icon-btn us-btn', href: '#/us', 'aria-label': t('us.open') }, svg(icons.heartPlusHeart), h('span', { class: 'us-btn__dot', hidden: true }));
  // Под названием — мелкая метка квеста «Я⁺ • Любовь» (владелец 18.11.2026)
  const brand = h('div', { class: 'app-header__brand gold-text' }, brandMark(), h('span', { class: 'app-header__quest' }, questMark()));
  const who = identity();
  const view = h('main', { class: 'app-view', id: 'view', tabindex: '-1' });
  const nav = h('nav', { class: 'app-nav', 'aria-label': t('app.name') },
    ...NAV.map((item) => item.placeholder
      ? shortcut.navItem(settings.get().shortcut) // своя кнопка (239): значок выбранного раздела + шестерёнка
      : h('a', { class: 'app-nav__item', href: `#/${item.route}`, dataset: { route: item.route } },
      svg(item.icon),
      h('span', {}, t(`nav.${item.route}`)),
    )),
  );
  const app = h('div', { class: 'app' },
    h('header', { class: 'app-header' }, back, who, h('span', { class: 'spacer' }), brand, liveBlock(() => news.decorate(cycle.headerButton())), keysButton(settings.get().profile), us, gear),
    view,
    nav,
  );
  mount(root, app);
  return { app, back, who, brand, gear, us, view, nav };
}

/* Программа: нет на телефоне — ждём её на экране входа; есть — молча сверяем отпечаток (вышла правка —
   придёт новый текст, и экран перерисуется сам через хранилище). Сессию больше не принимают — на вход. */
async function loadProgram() {
  // Пол ещё не выбран — чья программа, неизвестно: сначала «Кто ты?»
  if (side.needsChoice(account.current())) {
    draw();
    return;
  }
  if (!program.loaded()) {
    gate = { mode: 'loading', message: '' };
    draw();
  }
  try {
    await program.refresh();
    gate = { mode: 'form', message: '' };
    setTimeout(library.refresh, 2500); // после первого экрана: книги и расшифровки — на телефон
  } catch (err) {
    if (account.isClosed(err)) access.close();
    else if (account.isExpired(err)) return expire();
    else if (!program.loaded()) gate = { mode: 'failed', message: '' };
  }
  draw();
}

/* Доступ закрыт (срок вышел на телефоне или сервер ответил access_expired): свой экран вместо приложения,
   записи целы. «Проверить» спрашивает сервер — продлили, и всё открывается само. */
function drawClosed() {
  shell = null;
  const until = access.until();
  const check = h('button', { type: 'button', class: 'btn btn--ghost btn--block' }, t('access.check'));
  check.addEventListener('click', async () => {
    check.disabled = true;
    await account.refreshProfile();
    if (access.isOpen()) loadProgram();
    else toast({ title: t('access.stillClosed') });
    check.disabled = false;
    draw();
  });
  const out = h('button', { type: 'button', class: 'btn btn--ghost btn--block' }, t('settings.logout'));
  out.addEventListener('click', logout);
  mount(root, h('main', { class: 'app access-closed' },
    h('section', { class: 'card card--hero access-closed__card' },
      h('div', { class: 'access-closed__lock', 'aria-hidden': 'true' }, svg(icons.lock)),
      h('h1', { class: 'card__title' }, t('access.title')),
      until ? h('p', { class: 'caps access-closed__until' }, t('access.until', { date: new Date(until).toLocaleDateString() })) : null,
      h('p', { class: 'card__text' }, t('access.text')),
      h('div', { class: 'card__actions access-closed__actions' }, ticketLink(), check, out),
      exitLine(),
    ),
  ));
}

/* Пришли из «Кванта»: #kvant=<пропуск> — войти без пароля; #install — сразу «Значок на экран».
   Адрес тут же чистим: пропуск одноразовый и не должен остаться в истории и закладках.
   Уже вошла — пропуск не нужен (как у спорта). */
function takeKvantLink() {
  const params = new URLSearchParams(location.hash.replace(/^#\/?/, ''));
  const pass = params.get('kvant');
  const wantInstall = params.has('install');
  if (!pass && !wantInstall) return;
  if (wantInstall) {
    install.requestHighlight();
    install.requestOffer();
  }
  history.replaceState(null, '', location.pathname + location.search + (wantInstall ? '#/settings' : '#/today'));
  if (!pass || account.current()) return;
  gate = { mode: 'loading', message: '' };
  account.redeem(pass)
    .then(() => { loadProgram(); sync.now(); live.restart(); if (pendingInvite()) router.go('anketa'); })
    .catch((err) => {
      const key = `login.err.${err?.code}`;
      const text = t(key);
      gate = { mode: 'form', message: err?.code === 'invalid_pass' ? t('login.passExpired') : text === key ? '' : text };
      draw();
    });
}

async function onLogin(loginName, password) {
  await account.login(loginName, password);
  live.restart();
  side.follow(account.current());
  loadProgram();
  // Вошла — сразу забрать с сервера всё, что она вводила на других устройствах (sync/)
  sync.now();
}

/* Пол выбран (экран «Кто ты?») или администратор переключил часть: сервер сохраняет, сессия берёт пол, дальше —
   программа своей части и сверка данных. Отказ (нет сети, пол уже выбран) — исключение: экран покажет почему. */
async function chooseGender(gender) {
  await sync.now().catch(() => {});
  // Программа другой части — до переключения, пока на экране прежняя часть: переход мгновенный, без экрана входа
  // (владелец 22.11.2026). Уже на телефоне — сразу; не скачалась — как раньше, загрузится после переключения.
  const next = side.sideOfGender(gender);
  if (next && !program.loaded(next)) await program.refresh(next).catch(() => {});
  await account.chooseGender(gender);
  side.follow(account.current());
  gate = { mode: 'form', message: '' };
  loadProgram();
  sync.now();
}

// Выход из настроек: сессия и копия программы стираются, записи остаются на телефоне
async function logout() {
  const left = await sync.beforeLogout();
  program.forget();
  library.forget();
  gate = { mode: 'form', message: '' };
  await account.logout();
  live.restart();
  draw();
  if (left) toast({ title: t('settings.logoutLeft'), ms: 8000 });
}

function expire() {
  account.forget();
  program.forget();
  library.forget();
  gate = { mode: 'form', message: t('login.expired') };
  draw();
}

/* Экран без шапки и меню: вход, «Кто ты?», первая настройка. Выход в главное меню есть и здесь (владелец 26.12.2026:
   «чтобы был возврат в главное меню везде»). */
function bareScreen() {
  shell = null;
  const view = h('main', { class: 'app' });
  mount(root, view, exitLine());
  return view;
}

function drawGate() {
  const view = bareScreen();
  // Без сессии — форма (или ожидание, пока меняем пропуск из «Кванта»); с сессией — ждём программу
  const mode = !account.current()
    ? (gate.mode === 'loading' ? 'loading' : 'form')
    : gate.mode === 'failed' ? 'failed' : 'loading';
  // Язык — прямо на входе: телефон мог быть на чужом языке (владелец 19.11.2026)
  login.render(view, {
    mode, message: gate.message, onLogin, onRetry: loadProgram,
    lang: settings.get().lang, onLang: (value) => { settings.update({ lang: value }); draw(); },
  });
}

/* Что экран читал из хранилища при последней отрисовке (кроме живых блоков — у них свой список, ui/live.js).
   null — неизвестно (экран входа, «Кто ты?», первая настройка): тогда на любую запись с сервера перерисовка, как раньше.
   Запись с сервера в ключ, которого здесь нет, экран не трогает вовсе (см. subscribe ниже). */
let bodyKeys = null;
let relationsWait = false; // ждём сервер, чтобы спросить про отношения, — подписаться один раз

function draw() {
  // Рисуем сейчас — отложенная перерисовка с сервера уже не нужна
  clearTimeout(quietTimer);
  quietTimer = null;
  bodyKeys = null;
  const read = track(context);
  const ctx = read.value;
  // Часть по полу из сессии: цвет и тексты — до всего остального. Сменилась — своя программа и свои данные
  if (side.follow(ctx.account) && ctx.account && !side.needsChoice(ctx.account)) {
    loadProgram();
    sync.now();
  }
  setLang(ctx.lang);

  // Доступ к GSL Woman+ закрыт — решает телефон по сохранённой дате, как «Квант» (access/)
  if (ctx.account && !access.isOpen()) {
    drawClosed();
    return;
  }

  if (!ctx.account) {
    drawGate();
    return;
  }

  // Пол ещё не выбран — до приложения только «Кто ты?» (владелец: «при входе обязательно указать пол»)
  if (side.needsChoice(ctx.account)) {
    genderScreen.render(bareScreen(), { onChoose: chooseGender });
    return;
  }

  if (!program.loaded()) {
    drawGate();
    return;
  }

  if (!ctx.settings.onboarded && !sync.asked()) {
    // Новый человек или новый телефон — скажет сервер (sync/sync.js); до ответа — экран загрузки, а не чужая настройка
    drawGate();
    sync.whenAsked(draw);
    return;
  }

  if (!ctx.settings.onboarded) {
    // Пришёл по ссылке-приглашению (js/join-link/) — после первой настройки сразу в «Совместные квесты», там вход по коду
    onboarding.render(bareScreen(), { onDone: () => { router.go(pendingInvite() ? 'anketa' : pendingJoin() ? 'us' : 'today'); draw(); } });
    return;
  }

  // «Замужем» когда-то встало само — спросить один раз (владелец 28.12.2026). Сначала ответ сервера: на другом устройстве
  // могла уже выбрать. Нет сети — приложение работает как раньше, спросим, когда сервер ответит
  if (relations.needed(ctx.settings)) {
    if (sync.asked()) {
      relations.renderAsk(bareScreen(), { onDone: draw });
      return;
    }
    if (!relationsWait) { relationsWait = true; sync.whenAsked(scheduleQuietDraw); }
  }

  // Каркас пересобирается целиком, чтобы смена языка сразу дошла до шапки и панели. Перерисовка того же экрана не
  // сворачивает открытые главы и не сбрасывает прокрутку (js/keep-open/: «Слушать» больше не выбивает из книги)
  const keep = keepOpen.snapshot(shell?.view);
  // Перед заменой экрана — модули с собственной прокруткой (лента чата) запоминают, где человек (circles/chat-view.js)
  dispatchEvent(new Event('gsl:before-draw'));
  // Всё, что читается при сборке каркаса и экрана, записывается: от этого зависит, будить ли экран записью с сервера
  const built = track(() => drawView(ctx, keep));
  bodyKeys = new Set([...read.keys, ...built.keys]);
  // Пришли из «Кванта» за значком — лист с кнопкой, как только вход и первая настройка позади
  install.offerIfRequested();
}

/* Живой блок поменял своё содержимое (ui/live.js): украшения экрана, которые добавляются после отрисовки, — кнопки
   «Слушать», конец раздела — достаются и новому. Оба украшения не повторяются, если уже есть (проверка внутри). */
addEventListener('gsl:live-swapped', () => {
  if (!shell?.view.isConnected) return;
  listen.decorate(router.currentRoute() || router.routeName(), shell.view);
  foldEnd.decorate(shell.view);
});

/* Кружок «Мы» (пара, семья, дети) — красная точка у кнопки в шапке. Обновляется на месте и отдельно от экрана: новое
   сообщение должно зажечь точку, а не пересобирать страницу. Её чтение никому не записывается — точка сама следит. */
function paintChrome() {
  if (!shell?.us.isConnected) return;
  untracked(() => {
    const unread = circles.unread();
    const kids = kidAlerts();
    const dot = shell.us.querySelector('.us-btn__dot');
    dot.hidden = !unread.length && !kids.total;
    dot.classList.toggle('is-urgent', !!kids.total || unread.some((u) => u.msg.data?.signal === 'urgent'));
  });
}

function drawView(ctx, keep) {
  shell = buildShell();
  const name = router.currentRoute() || router.routeName();
  const screen = { today, journal: journalScreen, path, goals: goalsScreen, settings: settingsScreen, love: loveScreen, meet: meetScreen, search: searchScreen, help: helpScreen, archive: archiveScreen, redflag: redflagScreen, sos: sosScreen, intim: intimScreen, us: usScreen, anketa: anketaScreen, deal: dealScreen, honest: dealScreen, check: checkScreen, about: aboutScreen, charts: chartsScreen }[name] || today;

  // Шапка: везде — кто вошёл (фото, имя, кабинет) и название; в настройках — «назад» вместо себя
  // «Пять языков любви» — тоже подэкран: «назад» вместо себя
  const sub = name === 'settings' || name === 'love' || name === 'meet' || name === 'search' || name === 'help' || name === 'archive' || name === 'redflag' || name === 'sos' || name === 'intim' || name === 'us' || name === 'anketa' || name === 'deal' || name === 'honest' || name === 'check' || name === 'about' || name === 'charts';
  // «Назад» — на всех экранах, кроме «Сегодня» (владелец 14.11.2026)
  noteRoute(name);
  shell.back.hidden = name === 'today';
  if (shell.who) shell.who.hidden = sub;
  shell.gear.hidden = name === 'settings';
  shell.us.hidden = name === 'us';
  paintChrome();
  for (const a of shell.nav.querySelectorAll('.app-nav__item')) {
    if (a.dataset.route === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (name === 'today') {
    const strip = preview.bar(ctx.realDay);
    if (strip) shell.view.append(strip);
  }
  // Тяжёлый раздел ещё грузится — строка вместо него; загрузится — enter() нарисует экран (js/later/)
  if (!later.ready(name)) {
    laterView(shell.view, laterFailed === name);
    return;
  }
  screen.render(shell.view, ctx);
  shortcut.decorate(name, shell.view); // в разделах для чтения и анкетах: ленточка закладки и «Продолжить с закладки»
  listen.decorate(name, shell.view); // там же — кнопки «Слушать» у книг и глав; ушли с экрана — чтение стоп
  foldEnd.decorate(shell.view); // и конец у каждого раздела: золотая черта и «Свернуть» внизу (js/fold-end/)
  keepOpen.restore(shell.view, keep);
}

/* Перерисовка после изменений в хранилище. Пока открыт лист записи — откладываем: под ним
   ничего не должно прыгать, а после закрытия экран обновится один раз. */
function scheduleDraw() {
  if (sheetOpen()) {
    pending = true;
    return;
  }
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    draw();
  });
}

// Листание дней — страница остаётся на том же месте (владелец 16.11.2026: «переключать день в любом месте и смотреть,
// меняется или нет»); полоска со стрелками закреплена под шапкой (preview/preview.css)
preview.onChange(() => {
  const y = scrollY;
  draw();
  scrollTo({ top: y });
});

addEventListener('sheet-closed', () => {
  if (!pending) return;
  pending = false;
  draw();
});

subscribe((key, meta) => {
  // Отметки отправленных напоминаний и служебное состояние синхронизации экран не меняют
  // Раскрыта ли карточка (ui/fold.js) — вид, его карточка меняет сама, плавно; перерисовка оборвала бы движение
  // Черновик новой цели (goals/draft.js) пишется на каждую букву — строку ввода перерисовка оборвала бы
  if (key === 'reminders-sent' || key === 'sync' || key === 'photo-sync' || key === 'fold' || key === 'goal-draft') return;
  /* Кто читает этот ключ? Само приложение целиком — сообщение партнёра, правка с другого телефона, своё нажатие: правило
     одно для всех записей (ui/live.js). Экран читал ключ сам — перерисовка. Ключ читает только живой блок — блок
     обновит себя сам, экран не трогается (ни шапка, ни поле ввода, ни анимации). Ключ не читает никто из тех, кого мы
     знаем, — перерисовка, как раньше: вдруг запись служит сигналом, а читает её память модуля. */
  paintChrome(); // кружок «Мы» — на месте, без перерисовки
  const screenReads = bodyKeys === null || key === '*' || bodyKeys.has(key);
  if (!screenReads && watching(key)) return;
  // Свои нажатия рисуются сразу; пришедшее с сервера ждёт, пока человек не занят (ниже)
  if (meta?.server) scheduleQuietDraw();
  else scheduleDraw();
});

/* ПЕРЕРИСОВКА ИЗ-ЗА СЕРВЕРА — БЕЗ ПОМЕХ (владелец 04.12.2026: «сайт дёргается, не работает скролл… язык сбивался…
   кнопки с большим опозданием»). Свои нажатия рисуются сразу. А новое с сервера ждёт, пока человек: печатает в поле
   (кроме поля чата — там новое сообщение видно сразу), выбирает в списке, держит палец или кнопку мыши, листает
   (секунду после последней прокрутки) или выделяет текст. Отпустил — экран обновится один раз. */
let quietTimer = null;

function scheduleQuietDraw() {
  if (quietTimer) return;
  const attempt = () => {
    if (busy()) { quietTimer = setTimeout(attempt, 400); return; }
    quietTimer = null;
    scheduleDraw();
  };
  attempt();
}

// Полночь: новый день программы, даже если приложение не закрывали
function checkDayChange() {
  const iso = isoDate();
  if (iso !== lastIso) {
    lastIso = iso;
    scheduleDraw();
  }
}
setInterval(checkDayChange, 60_000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  checkDayChange();
  checkAccess();
});

/* Сверка срока доступа с сервером — при открытии и при возвращении в приложение, не чаще раза в 10 минут.
   Дату телефон проверяет сам каждую минуту (checkDayChange → перерисовка → access.isOpen). */
let accessCheckedAt = 0;
function checkAccess() {
  if (!account.current() || Date.now() - accessCheckedAt < 10 * 60_000) return;
  accessCheckedAt = Date.now();
  account.refreshProfile();
}

takeKvantLink();
// Вкладка уже открыта, а «Квант» прислал новую ссылку — та же обработка (до маршрутов: они читают адрес после)
addEventListener('hashchange', takeKvantLink);
// Ссылка-приглашение в пару или семью (#join=КОД, js/join-link/) — запомнить код и открыть «Совместные квесты»
takeJoinLink();
addEventListener('hashchange', takeJoinLink);
// Чужая ссылка на анкету (#/anketa?from=…, js/anketa/invite.js) — запомнить до входа и показать на экране анкеты
takeInviteLink();
addEventListener('hashchange', takeInviteLink);
stay.start();

// Ключ заработан, замок открыт — в новости; у ключа — та же подсказка «рекомендуем открыть» и кнопка «Открыть ключом»
locks.onEvent(news.fromLocks(account.current()?.gender, () => recommended(settings.get().profile).map((l) => l.title)));
news.setAction('keys', () => openKeys(settings.get().profile));
news.setChat(() => circles.unread().length); // сообщения в чате — колокольчик тоже красный
// Прислали анкету: красный колокольчик, строка в новостях; окно — когда приложение открыто и человек не на самой анкете
news.setInvites(() => anketaInbox.waiting().map((i) => ({ title: anketaText('invite.title', { name: i.from.name }), href: '#/anketa' })));
anketaInbox.start(() => Boolean(shell?.view.isConnected && account.current() && access.isOpen() && router.currentRoute() !== 'anketa' && !document.querySelector('[data-quiet], .ask-backdrop')));
cycle.setTop(news.block); // календарь открывается новостями (js/news/)
news.startServer(); // новости администратора: текст, фото, видео (js/news/server.js, 08.12.2026)
locks.start(); // ключи и замки: состояние с сервера, день квеста — по отметке задания (js/locks/)

/* Разделу нужно то, что ещё не загружено (js/later/), — загрузить и войти заново, если человек всё ещё здесь. */
let laterFailed = null;
function enterLater(name, screen) {
  if (renewFor()) return; // новая сборка уже встала — сначала она: части разных сборок не смешиваются
  laterFailed = null;
  draw();
  scrollTo({ top: 0 });
  later.load(name).then(() => {
    fine(name);
    if (router.currentRoute() === name) enter(name, screen, true);
  }, (err) => {
    console.warn('Раздел не загрузился:', err);
    if (router.currentRoute() === name && again(name)) return;
    laterFailed = name;
    if (router.currentRoute() === name) draw();
  });
}

function enter(name, screen, loaded = false) {
  if (!loaded && !later.ready(name, true)) {
    enterLater(name, screen);
    return;
  }
  screen?.onEnter?.();
  if (sheetOpen()) return;
  draw();
  scrollTo({ top: 0 });
  shortcut.entered(name); // переход к закладке — вернуть место; пришли по шестерёнке — к карточке «Моя кнопка»
}

router.start((name, screen) => {
  if (name === 'today') atHome(); // новая версия ждёт — встаёт здесь, а не посреди чтения (core/updates.js)
  enter(name, screen);
});

// Звук напоминания на открытом приложении: телефон разрешает его только после касания (ui/tick.js)
addEventListener('pointerdown', () => sound.unlock(), { once: true, capture: true });
reminders.start({
  // Закрытое приложение не напоминает о себе (как «Квант»: закрытое приложение не будит человека)
  context: () => ({ settings: access.isOpen() ? settings.get() : null, entries: journal.all() }),
  // Напоминание на открытом приложении — красной плашкой и со звуком (владелец 25.11.2026: «чтобы бросалось в глаза»)
  inApp: (item) => { sound.alert(); toast({ title: item.title, text: item.body, ms: 15000, tone: 'alert', onClick: () => router.go('today') }); },
});

if (account.current()) {
  if (gate.mode !== 'loading') loadProgram();
  checkAccess();
}

// Chrome разрешил поставить значок — показать кнопку в настройках
install.onChange(() => router.currentRoute() === 'settings' && scheduleDraw());

// Первый экран на месте — тихо догрузить «Скорую помощь» и запасти книги и расшифровки: откроются и без сети
setTimeout(() => account.current() && later.load('sos').catch(() => {}), 2500);
library.start();
// Пришёл текст книги или карты: открытому экрану — поднять его и перерисоваться
library.onChange(() => later.load(router.currentRoute()).then(scheduleDraw, () => {}));

// Снимки, на которые больше не ссылается ни одна запись (закрыла форму без «Сохранить»), — стереть
setTimeout(() => media.prune([...usedPhotoIds(), ...sync.parkedPhotoIds()]).catch(() => {}), 4000);

// Копия данных на сервере и обмен между устройствами (владелец 13.11.2026) — как у GoldenFit
sync.start();

// Копия на почту человека (backup/, владелец 15.11.2026): раз в месяц спросить «Сохранить на свою почту?» — на «Сегодня»
// shell — поверх первых вопросов лист мешал ответить (29.12.2026)
setTimeout(() => { if (shell && router.currentRoute() === 'today') backup.maybeAsk().catch(() => {}); }, 5000);

// «Пара» и «Семья» (circles/): обмен при открытии, возврате и раз в 30 секунд на экране; новое сообщение — плашка
circles.start();
// Живой канал (js/live/): сервер сам говорит «в паре новое» — опрос остаётся запасным
live.start();
// Пуш о новом сообщении пришёл, а приложение открыто — сверка сразу (sw.js: gsl-push), без ожидания круга опроса
navigator.serviceWorker?.addEventListener('message', (e) => {
  if (e.data?.type !== 'gsl-push') return;
  circles.wake();
  anketaInbox.refresh();
  sync.now();
});
watchHabits();
circles.onMessage(({ circle, msg }) => {
  if (router.currentRoute() === 'us') return;
  const name = circles.memberName(circle, msg.author);
  const urgent = msg.data?.signal === 'urgent';
  const text = msg.data?.text || (msg.data?.signal && !urgent ? t(`us.chat.signals.${msg.data.signal}`) : '');
  toast({ title: t(urgent ? 'us.chat.urgentFrom' : 'us.chat.newFrom', { name }), text, ms: 8000, onClick: () => router.go('us') });
});

// В приложении для Android: напоминания при закрытом приложении, будильник, виджет (native/)
native.start(() => ({ settings: settings.get(), entries: journal.all() }));

registerWorker({ onUpdated: () => toast({ title: t('update.ready') }) });
// Уведомления о новых сообщениях пары и семьи: разрешение уже есть — подписаться на пуши сервера (js/push/)
push.ensure();
// Напоминания с сервера: расписание на неделю уходит серверу, в час напоминания он присылает пуш — и на iPhone (reminders/server.js)
remindServer.start(() => ({ settings: access.isOpen() ? settings.get() : null, entries: journal.all() }));
// Записи «Проверь свой голос» живут до конца дня: вчерашние стираются при открытии (js/voice-check/)
import('./voice-check/voice-check.js').then((m) => m.sweep()).catch(() => {});
