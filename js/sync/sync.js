import { read, write, remove, subscribe, fromServer } from '../core/store.js';
import * as clock from '../core/clock.js'; // время правок — по часам сервера
import { takeBatch } from '../core/batch.js';
import { sameData } from '../core/same.js';
import { current, request as apiRequest, isClosed } from '../account/session.js';
import * as access from '../access/access.js';
import * as side from '../side/side.js';
import * as media from '../media/photos.js';
import { syncPhotos, _use as usePhotos } from './photos.js';
import { syncVoices, _use as useVoices } from './voices.js';

/* СИНХРОНИЗАЦИЯ GSL WOMAN+ МЕЖДУ УСТРОЙСТВАМИ (владелец 13.11.2026: «это очень важно, обязательно»).

   До неё всё, что вводит женщина, жило только на одном устройстве. Теперь — как у GoldenFit: сервер «Кванта»
   хранит копию (POST /api/woman/sync, таблица woman_records), вошла на любом устройстве — всё на месте.
   Приложение остаётся автономным: правки сразу ложатся в хранилище телефона, а сюда — в очередь отправки;
   нет сети — очередь ждёт и уходит, когда связь появится.

   Что синхронизируется — COLLECTIONS: записи (каждая отдельно), цели, отметки утренней минуты и выпитого стакана воды по дням,
   настройки, «Пять языков любви». Фото — отдельным шагом (они тяжёлые). Остальные модули о синхронизации
   ничего не знают: этот модуль сам замечает изменение ключа хранилища и сам находит, что поменялось
   (сравнение с «тенью» — отпечатками того, что уже согласовано с сервером).

   Правила:
   - побеждает более поздняя правка (updatedAt), удаление доходит пометкой — так решает и сервер;
   - первый раз на устройстве (данные были до синхронизации): сначала забираем то, что уже есть на сервере;
     одиночное (настройки, языки) — берём с сервера, если оно там есть; из списков — добавляем то, чего на
     сервере ещё нет. Так полный кабинет на компьютере не затрётся пустым телефоном;
   - на устройство вошла ДРУГАЯ женщина — данные прежней с него убираются (они у неё на сервере), в кабинет
     новой они не уходят ни при каких условиях. */

const STATE = 'sync';
const ID_RX = /^[A-Za-z0-9_.:-]{1,64}$/;
const LEGACY = '2000-01-01T00:00:00.000Z';
const DEBOUNCE_MS = 2000;
const PERIOD_MS = 5 * 60_000;

/* Что синхронизируется: ключ хранилища, вид записи на сервере и как значение раскладывается на записи.
   list — массив объектов с id; map — объект «ключ → значение»; single — один объект целиком. */
export const COLLECTIONS = [
  { key: 'entries', kind: 'entry', type: 'list', empty: [] },
  { key: 'goals', kind: 'goal', type: 'list', empty: [] },
  { key: 'morning', kind: 'morning', type: 'map', empty: {} },
  // Стакан тёплой воды выпит — по дням (water/water-log.js), с 40
  { key: 'waterlog', kind: 'water', type: 'map', empty: {} },
  // Кегель и шаги — по дням (habits/logs.js), с 42
  { key: 'kegel', kind: 'kegel', type: 'map', empty: {} },
  // Стакан воды на ночь (water/water-log.js), с 43
  { key: 'waternight', kind: 'waternight', type: 'map', empty: {} },
  { key: 'steps', kind: 'steps', type: 'map', empty: {} },
  // «Ранний сон» — отметки «легла вовремя» по дням (early-sleep/log.js, 18.12.2026)
  { key: 'sleeplog', kind: 'sleeplog', type: 'map', empty: {} },
  // Месяц «Юбка и платье» — отметка и ответы по дням (skirt-month/log.js, 18.12.2026)
  { key: 'skirtlog', kind: 'skirtlog', type: 'map', empty: {} },
  // Практики «Женщина⁺» / «Мужчина⁺» — что начато, отметки, ответы (practices/log.js, 18.12.2026)
  { key: 'practices', kind: 'practices', type: 'map', empty: {} },
  // «Получилось» у «Пяти языков любви» и «Я-сообщения» (score/deeds.js, сборка 57)
  { key: 'deeds', kind: 'deeds', type: 'map', empty: {} },
  // «В поиске» — действия по дням: из одного журнала и полоски 7 дней, и балл дня (search/steps.js, сборка 98)
  { key: 'searchlog', kind: 'searchlog', type: 'map', empty: {} },
  { key: 'settings', kind: 'settings', type: 'single', empty: null },
  { key: 'love', kind: 'love', type: 'single', empty: null },
  // Записи после свиданий — «Знакомство» (meet/, 14.11.2026)
  { key: 'meetnotes', kind: 'meetnote', type: 'list', empty: [] },
  // «Правила нашего дома» — «Помощь» (help/rules.js, 14.11.2026)
  { key: 'houserules', kind: 'houserules', type: 'single', empty: null },
  // Письма себе в будущее — «Цели» (letters/, 14.11.2026)
  { key: 'letters', kind: 'letter', type: 'list', empty: [] },
  // Карта желаний «Интим 18⁺» (intim/map.js, 21.11.2026)
  { key: 'intimmap', kind: 'intimmap', type: 'single', empty: null },
  // «Карты рождения»: партнёр, бизнес, дети (js/charts/people.js) — между устройствами и в копию на почту (владелец 26.11.2026)
  { key: 'charts-people', kind: 'chartspeople', type: 'single', empty: [] },
  // Анкеты по идеям книг Ольги Валяевой — ответы по id анкеты (js/checks/, 11.12.2026)
  { key: 'checks', kind: 'checks', type: 'map', empty: {} },
  // Календарь цикла — её дни и длина цикла (cycle/cycle.js, 27.12.2026): жили только на телефоне, и новый телефон
  // показывал пустой календарь. Наставнику не видны. Отметки мужчины о ней (cycle-her) остаются только на его телефоне
  { key: 'cycle', kind: 'cycle', type: 'single', empty: null },
  // Свои праздники и дни рождения без пары (cycle/cycle.js); в паре — общая запись пары
  { key: 'events', kind: 'events', type: 'single', empty: null },
  // «7 чакр в паре» — ответы анкеты (chakra-check/check.js, 27.12.2026): терялись на новом телефоне
  { key: 'chakra-test', kind: 'chakratest', type: 'single', empty: null },
];
/* НЕОТПРАВЛЕННОЕ ПРЕЖНЕГО ЧЕЛОВЕКА (28.12.2026). Записала без связи и вышла, а на этом телефоне вошёл другой — раньше
   её неотправленные записи стирались, хотя при выходе написано «Записи останутся на этом телефоне». Теперь очередь
   откладывается под её кабинетом и уходит, когда она снова войдёт здесь. Другой человек её не видит, в его кабинет она
   не попадает. { [владелец]: { [вид/id]: правка } } */
const PARKED = 'sync-parked';

/* Личное, что живёт только на этом телефоне: вошёл другой человек — чужого видеть не должен (wipeForOther) */
const LOCAL_ONLY = ['cycle-her', 'bookmarks', 'locks-day', 'womanplus', 'inspire-seen', 'goal-draft', 'backup', 'inviter'];
const BY_KEY = Object.fromEntries(COLLECTIONS.map((c) => [c.key, c]));
const BY_KIND = Object.fromEntries(COLLECTIONS.map((c) => [c.kind, c]));

let requestFn = apiRequest;
let applying = false;
let timer = null;
let running = null;
let started = false;
// Состояние идущего обмена: правки, сделанные во время него, ложатся сюда же и уйдут следующей пачкой
let active = null;

/* ---------- Состояние ---------- */

function state() {
  const s = read(STATE, null);
  return s && typeof s === 'object'
    ? { userId: s.userId || null, cursor: Number(s.cursor) || 0, shadow: s.shadow || {}, pending: s.pending || {}, savedAt: s.savedAt || null, status: s.status || '', fresh: Boolean(s.fresh) }
    : { userId: null, cursor: 0, shadow: {}, pending: {}, savedAt: null, status: '' };
}

function save(s) {
  write(STATE, s);
}

/** Для настроек: когда последний раз сохранилось на сервере, сколько ждёт отправки и что с сетью. */
export function status() {
  const s = state();
  return { savedAt: s.savedAt, pending: Object.keys(s.pending).length, status: s.status };
}

/* ---------- Раскладка значений на записи и обратно ---------- */

// Короткий отпечаток: тень хранит его, а не копию данных
function hash(value) {
  const str = JSON.stringify(value);
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return `${str.length}:${h.toString(36)}`;
}

const isMeaningful = (v) => v && typeof v === 'object' && Object.keys(v).length > 0;

function toRecords(c, value) {
  const out = new Map();
  if (c.type === 'list') {
    for (const item of Array.isArray(value) ? value : []) if (item && typeof item.id === 'string' && ID_RX.test(item.id)) out.set(item.id, item);
  } else if (c.type === 'map') {
    for (const [k, v] of Object.entries(value && typeof value === 'object' ? value : {})) if (ID_RX.test(k)) out.set(k, v);
  } else if (isMeaningful(value)) {
    out.set('main', value);
  }
  return out;
}

function fromRecords(c, records, prev) {
  if (c.type === 'list') {
    // Порядок прежний; новые — в конец по времени создания
    const old = Array.isArray(prev) ? prev.filter((x) => records.has(x?.id)).map((x) => records.get(x.id)) : [];
    const known = new Set(old.map((x) => x.id));
    const added = [...records.values()].filter((x) => !known.has(x.id))
      .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    return [...old, ...added];
  }
  if (c.type === 'map') return Object.fromEntries(records);
  return records.get('main') ?? c.empty; // стёрто на другом устройстве — и здесь
}

function writeLocal(c, value) {
  applying = true;
  try {
    fromServer(() => write(c.key, value));
  } finally {
    applying = false;
  }
}

/* ---------- Что поменялось на устройстве ---------- */

function diff(s, c, when) {
  const now = toRecords(c, read(c.key, c.empty));
  // Этого вида телефон ещё не сверял (появился в новой сборке): то, что уже есть на сервере, главнее (как в adopt)
  const at = s.shadow[c.kind] ? when : LEGACY;
  const shadow = s.shadow[c.kind] || {};
  const next = {};
  for (const [id, data] of now) {
    const h = hash(data);
    next[id] = h;
    if (shadow[id] !== h) s.pending[`${c.kind}/${id}`] = { kind: c.kind, id, data, updatedAt: at, deletedAt: null };
  }
  for (const id of Object.keys(shadow)) {
    if (!now.has(id)) s.pending[`${c.kind}/${id}`] = { kind: c.kind, id, data: null, updatedAt: when, deletedAt: when };
  }
  s.shadow[c.kind] = next;
}

function onLocalChange(key) {
  // Сменила или убрала фото профиля — обменяться сразу (само фото ходит в sync/photos.js)
  if (key === 'avatar' && !applying) {
    schedule();
    return;
  }
  const c = BY_KEY[key];
  if (!c || applying) return;
  const s = active || state();
  if (!s.userId || s.userId !== owner()) return;
  diff(s, c, clock.stamp());
  if (!active) save(s);
  schedule();
}

/* ---------- Пришло с сервера ---------- */

function apply(s, changes) {
  const grouped = new Map();
  for (const ch of changes) {
    const c = BY_KIND[ch.kind];
    if (!c) continue;
    // Здесь уже есть более новая правка, ещё не отправленная, — она победит на сервере, не откатываем
    const mine = s.pending[`${ch.kind}/${ch.id}`];
    if (mine && mine.updatedAt > ch.updatedAt) continue;
    if (!grouped.has(c)) grouped.set(c, []);
    grouped.get(c).push(ch);
  }
  for (const [c, list] of grouped) {
    const prev = read(c.key, c.empty);
    const records = toRecords(c, prev);
    const shadow = s.shadow[c.kind] || (s.shadow[c.kind] = {});
    for (const ch of list) {
      if (ch.deletedAt || ch.data === null) {
        records.delete(ch.id);
        delete shadow[ch.id];
      } else if (records.has(ch.id) && sameData(records.get(ch.id), ch.data)) {
        // Вернулась своя же запись (поля переставлены) — на телефоне она уже есть: не писать и экран не будить, иначе
        // в открытом чате поле ввода теряло фокус и клавиатура закрывалась (27.12.2026)
        shadow[ch.id] = hash(records.get(ch.id));
      } else {
        records.set(ch.id, ch.data);
        shadow[ch.id] = hash(ch.data);
      }
    }
    writeLocal(c, fromRecords(c, records, prev));
  }
}

/* ---------- Обмен с сервером ---------- */

let runner = null; // чей обмен идёт (owner)

async function exchange(s, changes) {
  // Пока шёл обмен, вышла и вошёл другой: запрос ушёл бы уже с его входом — чужое в его кабинет не отправлять
  if (owner() !== runner) throw new Error('sync: другой человек');
  const res = await requestFn(`${side.api()}/sync`, { body: { cursor: s.cursor, changes } });
  clock.tell(res?.now);
  return res || { cursor: s.cursor, changes: [], more: false };
}

// Забрать всё, что новее курсора, страницами
async function pullAll(s) {
  const got = [];
  for (let guard = 0; guard < 200; guard++) {
    const r = await exchange(s, []);
    got.push(...r.changes);
    s.cursor = r.cursor;
    if (!r.more) break;
  }
  return got;
}

/* Первый раз на этом устройстве под этим кабинетом: свести то, что уже здесь, с тем, что на сервере. */
async function adopt(s, userId) {
  // Своё, чего на сервере может не быть: отложенное на этом телефоне (PARKED) и правки, сделанные с прошлой попытки,
  // если связь тогда оборвалась. Лежит в очереди: оборвётся и сейчас — не потеряется
  const mine = { ...read(PARKED, {})?.[userId], ...(s.fresh && s.userId === userId ? s.pending : {}) };
  s.userId = userId;
  s.fresh = true;
  s.cursor = 0;
  s.shadow = {};
  s.pending = mine;
  const server = await pullAll(s);
  const kept = Object.values(s.pending); // и то, что правили, пока ждали ответа
  s.pending = {};
  const byKind = new Map();
  for (const ch of server) {
    if (!byKind.has(ch.kind)) byKind.set(ch.kind, new Map());
    byKind.get(ch.kind).set(ch.id, ch);
  }
  for (const c of COLLECTIONS) {
    const local = toRecords(c, read(c.key, c.empty));
    const remote = byKind.get(c.kind) || new Map();
    const merged = new Map();
    for (const [id, ch] of remote) if (!ch.deletedAt && ch.data !== null) merged.set(id, ch.data);
    if (c.type === 'single') {
      // Одиночное: есть на сервере — берём оттуда; нет — отправляем своё
      if (!merged.has('main') && local.has('main')) {
        merged.set('main', local.get('main'));
        s.pending[`${c.kind}/main`] = { kind: c.kind, id: 'main', data: local.get('main'), updatedAt: LEGACY, deletedAt: null };
      }
    } else {
      // Списки: чего на сервере нет (и не удалено там) — добавляем и отправляем
      for (const [id, data] of local) {
        if (merged.has(id) || remote.get(id)?.deletedAt) continue;
        merged.set(id, data);
        s.pending[`${c.kind}/${id}`] = { kind: c.kind, id, data, updatedAt: data?.updatedAt || data?.createdAt || LEGACY, deletedAt: null };
      }
    }
    // Новее серверного — на место и в очередь
    for (const p of kept) {
      if (p.kind !== c.kind || remote.get(p.id)?.updatedAt >= p.updatedAt) continue;
      if (p.deletedAt) merged.delete(p.id);
      else merged.set(p.id, p.data);
      s.pending[`${p.kind}/${p.id}`] = p;
    }
    s.shadow[c.kind] = Object.fromEntries([...merged].map(([id, data]) => [id, hash(data)]));
    writeLocal(c, fromRecords(c, merged, read(c.key, c.empty)));
  }
  s.fresh = false;
}

/* Другой человек вошёл на этом устройстве: данные прежнего — у него на сервере, здесь их убираем. Тот же человек
   сменил часть (администратор, настройки → «Часть приложения»): записи прежней части тоже уходят, а настройки
   остаются — иначе без отметки onboarded до прихода данных новой части на экране стартовая страница знакомства
   (владелец 22.11.2026: «переключаться мгновенно, без всяких других страничек»). Свои настройки новой части на
   сервере есть — adopt() их возьмёт (одиночное — с сервера); нет — уйдут туда эти. */
const SAME_PERSON_KEEPS = new Set(['settings']);

function wipeForOther(samePerson) {
  for (const c of COLLECTIONS) {
    if (samePerson && SAME_PERSON_KEEPS.has(c.key)) continue;
    writeLocal(c, c.empty);
  }
  if (!samePerson) for (const key of LOCAL_ONLY) if (read(key, null) !== null) remove(key);
}

/** Отложить неотправленное прежнего человека, пока он не войдёт здесь снова. */
function park(s) {
  if (!Object.keys(s.pending).length) return;
  const all = read(PARKED, {}) || {};
  write(PARKED, { ...all, [s.userId]: { ...all[s.userId], ...s.pending } });
}
function unpark(userId) {
  const { [userId]: mine, ...rest } = read(PARKED, {}) || {};
  if (mine) Object.keys(rest).length ? write(PARKED, rest) : remove(PARKED);
}

/* Для erase/erase.js: дождаться идущего обмена, чужое отложенное сберечь */
export const hush = () => { clearTimeout(timer); return running?.catch(() => {}); };
export const parked = () => read(PARKED, {}) || {};
export const keepParked = (rest) => write(PARKED, rest);

/** Снимки к отложенным записям: их не стирать, но и новому человеку не показывать и не отправлять. */
export function parkedPhotoIds(all = parked()) {
  const out = new Set();
  for (const mine of Object.values(all)) {
    for (const p of Object.values(mine)) for (const id of Array.isArray(p.data?.photos) ? p.data.photos : []) out.add(id);
  }
  return [...out];
}

// Ключ владельца — «кабинет» или «кабинет:man» (side.ownerKey): тот же кабинет, другая часть
const personOf = (ownerKey) => String(ownerKey).split(':')[0];

/* Чьи данные на этом телефоне: кабинет и часть GSL (W+M)⁺ (side/side.js → ownerKey). У женской части — просто
   кабинет, как было всегда; у мужской — «кабинет:man». Администратор переключил часть — для телефона это как
   другой человек: данные прежней части уже на сервере, здесь их убираем и забираем свои. */
function owner() {
  const id = current()?.userId;
  return id ? side.ownerKey(id) : null;
}

/* ПЕРВЫЙ ОТВЕТ СЕРВЕРА (27.12.2026). На новом телефоне до него неизвестно, новый это человек или у него уже месяцы
   записей: раньше успевала показаться «первая настройка», и набранное в ней стиралось, когда приходили данные. */
let settled = null;
const waiting = [];
function settle(me) {
  settled = me;
  waiting.splice(0).forEach((fn) => fn());
}
/** Известно ли уже, что есть у этого человека на сервере (или что связи нет). */
export const asked = () => settled !== null && settled === owner();
/** Дождаться этого: fn — один раз. */
export function whenAsked(fn) {
  if (!waiting.includes(fn)) waiting.push(fn);
  now();
}

async function run() {
  const session = current();
  // Пол ещё не выбран — какой части данные, неизвестно: ждём (screens/gender/)
  if (!session?.userId || !access.isOpen() || side.needsChoice(session)) return;
  const me = owner();
  const s = state();
  active = s;
  runner = me;
  let adopted = false;
  try {
    s.status = 'syncing';
    if (s.userId && s.userId !== me) {
      park(s);
      wipeForOther(personOf(s.userId) === personOf(me));
      // И фото прежней: снимки, её фото профиля и что согласовано по фото
      await media.prune(parkedPhotoIds(), { avatar: false });
      write('avatar', null);
      write('photo-sync', {});
      s.userId = null;
    }
    if (!s.userId || s.fresh) {
      await adopt(s, me);
      adopted = true;
    }
    settle(me);
    // Сверить всё с тенью: правка, о которой не пришёл сигнал, тоже уйдёт
    const when = clock.stamp();
    for (const c of COLLECTIONS) diff(s, c, when);
    // Отправить очередь (пачками — core/batch.js) и забрать новое
    for (let guard = 0; guard < 200; guard++) {
      const batch = takeBatch(Object.values(s.pending), 500);
      const r = await exchange(s, batch);
      for (const sent of batch) {
        const key = `${sent.kind}/${sent.id}`;
        if (s.pending[key]?.updatedAt === sent.updatedAt) delete s.pending[key];
      }
      apply(s, r.changes);
      s.cursor = r.cursor;
      if (!r.more && !Object.keys(s.pending).length) break;
    }
    // Фото — после записей: теперь видно, какие снимки к ним нужны (sync/photos.js)
    if (owner() !== me) throw new Error('sync: другой человек');
    await syncPhotos().catch(() => {});
    // Голос к целям — тоже после записей: видно, к каким целям он нужен (sync/voices.js)
    await syncVoices().catch(() => {});
    s.savedAt = new Date().toISOString();
    s.status = 'ok';
  } catch (err) {
    // Свести с сервером не вышло — своё, набранное до ответа, всё равно в очередь: войдёт другой человек — отложится (PARKED)
    if (s.fresh && owner() === me) for (const c of COLLECTIONS) diff(s, c, clock.stamp());
    if (isClosed(err)) access.close();
    s.status = err?.code === 'network' ? 'offline' : 'error';
  } finally {
    active = null;
    settle(me); // и без сети: ждать больше нечего
  }
  save(s);
  if (adopted) unpark(me); // отложенное уже в очереди, а очередь — на диске
}

/** Перед выходом: отправить, что успеем (без связи не ждём), и сказать, сколько осталось ждать на этом телефоне. */
export async function beforeLogout(ms = 3000) {
  if (globalThis.navigator?.onLine !== false) {
    await Promise.race([now().catch(() => {}), new Promise((done) => { setTimeout(done, ms); })]);
  }
  return status().pending;
}

/** Синхронизировать сейчас (не чаще одного обмена одновременно). */
export function now() {
  if (!running) running = run().finally(() => { running = null; });
  return running;
}

function schedule() {
  clearTimeout(timer);
  timer = setTimeout(now, DEBOUNCE_MS);
}

/** Запуск один раз из main.js: следит за изменениями и сверяется при открытии, возвращении, появлении сети и раз в 5 минут. */
export function start() {
  if (started) return;
  started = true;
  subscribe(onLocalChange);
  addEventListener('online', () => now());
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && now());
  setInterval(() => now(), PERIOD_MS);
  now();
}

/** Для проверок: подменить запрос к серверу. */
export function _useRequest(fn) {
  requestFn = fn;
  // Фото ходят тем же подставным сервером; сами снимки в проверках не качаются
  usePhotos({ request: fn, raw: async () => null });
  useVoices(fn);
}
