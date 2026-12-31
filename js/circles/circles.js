import { sameData } from '../core/same.js';
import { read, readShared, write, subscribe, fromServer } from '../core/store.js';
import { isoDate, addDays } from '../core/dates.js';
import { current, request } from '../account/session.js';
import * as side from '../side/side.js';
import * as clock from '../core/clock.js'; // время правок — по часам сервера
import { takeBatch } from '../core/batch.js';

/* «ПАРА» И «СЕМЬЯ» — ДАННЫЕ И ОБМЕН (владелец 13.11.2026, ТЗ — docs/TZ-para-semya.md; сервер — planner/server/src/circles/).

   Контур (circle) — пара или семья: участники и общие записи (items). На телефоне:
     circles     — { userId, list }: мои контуры с участниками (как их отдал сервер);
     circle-data — { [id]: { cursor, items, pending } }: общие записи по ключу «вид/id» и то, что ждёт отправки.

   Обмен — ничего нового (владелец: «как сейчас: изменилось — сразу на сервер; у другого — обновилось»):
     - правка (put / drop) ложится сразу на телефон и через полсекунды уходит на сервер; нет сети — ждёт;
     - получатель спрашивает список своих контуров при открытии, при возврате в приложение и раз в 30 секунд,
       пока оно на экране: в списке — номер последней правки каждого контура; вырос — дочитываем записи.
   Закрытое приложение ничего не спрашивает (сознательно: без сторонних служб и без нагрузки на телефон).

   Запись: { kind, id, author, data, updatedAt, deletedAt }. Свои виды (msg, mark, talk, contrib) сервер даёт
   править только автору. Отдельные части — chat.js, wishes.js, goals-model.js, talk.js, dreams.js. */

const LIST = 'circles';
const DATA = 'circle-data';
const SEEN = 'circle-seen';
const BASE = '/api/gsl/circles';
const POLL_MS = 30_000;
// Открыт «Мы» (чат пары или семьи) и окно на виду — как в мессенджере, раз в 5 секунд; в остальное время — раз в 30;
// свёрнуто — ни разу (батарея). Новое сообщение будит и раньше: пуш (sw.js → main.js → wake()).
const FAST_MS = 5_000;
const PUSH_DELAY_MS = 500;
const MAX_PUSH = 300; // записей в одном обмене — предел сервера (circles.js)

let requestFn = request;
let pushTimer = null;
let running = null;
let started = false;
const listeners = new Set();

/* ---------- Чтение ---------- */

function listState() {
  const s = read(LIST, null);
  const me = current()?.userId || null;
  return s && s.userId === me && Array.isArray(s.list) ? s.list : [];
}

/** Мои контуры: пара и/или семья. */
export const all = () => listState();
export const pair = () => all().find((c) => c.kind === 'pair') || null;
export const family = () => all().find((c) => c.kind === 'family') || null;
export const byId = (id) => all().find((c) => c.id === id) || null;

/** Контур готов: в паре двое, в семье есть хотя бы один родитель (дети — по желанию). */
export const isComplete = (c) => !!c && (c.kind === 'pair' ? c.members.filter((m) => m.role !== 'child').length === 2 : true);

export const meOf = (c) => c?.members.find((m) => m.id === c.me) || null;
export const othersOf = (c) => (c ? c.members.filter((m) => m.id !== c.me) : []);
export const partnerOf = (c) => othersOf(c).find((m) => m.role !== 'child') || null;
export const memberName = (c, id) => c?.members.find((m) => m.id === id)?.name || '';
/** Короткая метка участника для ключей записей (ключ ограничен 64 знаками). */
export const short = (memberId) => String(memberId).replace(/-/g, '').slice(0, 8);

function dataState() {
  const s = read(DATA, {});
  return s && typeof s === 'object' ? s : {};
}

function slot(id) {
  const d = dataState()[id];
  return d && typeof d === 'object' ? { cursor: d.cursor || 0, items: d.items || {}, pending: d.pending || {} } : { cursor: 0, items: {}, pending: {} };
}

/* Чтение для показа — из общего разобранного вида (core/store.js: readShared) с готовой раскладкой по видам: экран
   спрашивает записи сотни раз за отрисовку (лента чата — у каждого сообщения), а разбор и раскладка делаются один раз
   после каждой записи (владелец 09.12.2026: чат зависал и не листался). Правки (put, drop, сверка) берут свою копию —
   slot() выше. Записи из items() не меняют на месте: это общий вид. */
const views = new WeakMap(); // разобранный вид хранилища → { [circleId]: { byKind: Map, all: [], map: {} } }
function view(circleId) {
  const state = readShared(DATA, null);
  if (!state || typeof state !== 'object') return null;
  let per = views.get(state);
  if (!per) views.set(state, (per = {}));
  if (!per[circleId]) {
    const map = state[circleId]?.items || {};
    const all = Object.values(map).filter((x) => !x.deletedAt);
    const byKind = new Map();
    for (const x of all) (byKind.get(x.kind) || byKind.set(x.kind, []).get(x.kind)).push(x);
    per[circleId] = { all, byKind, map };
  }
  return per[circleId];
}

/** Живые записи контура одного вида (или всех) — новый массив, его можно сортировать. */
export function items(circleId, kind = null) {
  const v = view(circleId);
  if (!v) return [];
  return (kind ? v.byKind.get(kind) || [] : v.all).slice();
}

/** Записи контура сверены с сервером до конца: пусто — значит правда пусто, а не «ещё не загрузилось». */
const checked = new Set();
export const loaded = (circleId) => checked.has(circleId);
const onceLoaded = new Set();
/** fn() — записи какого-то контура впервые сверены с сервером до конца. */
export const onLoaded = (fn) => { onceLoaded.add(fn); };

export const item = (circleId, kind, id) => {
  const x = view(circleId)?.map[`${kind}/${id}`];
  return x && !x.deletedAt ? x : null;
};

/* ---------- Неделя ---------- */

/** Понедельник календарной недели даты (желания, счётчики «на неделю», разговор). */
export function weekOf(iso = isoDate()) {
  const d = new Date(`${iso}T12:00:00`);
  const shift = (d.getDay() + 6) % 7;
  return addDays(iso, -shift);
}
export const compact = (iso) => iso.replace(/-/g, '');

/* ---------- Правки ---------- */

function saveSlot(id, s) {
  const all = dataState();
  all[id] = s;
  write(DATA, all);
}

/* Те же данные — независимо от порядка полей. Сервер хранит записи в jsonb, а jsonb переставляет поля по-своему
   ({ date, time, city } возвращается как { city, date, time }): сравнение строкой видело «изменение» и слало запись
   заново после каждой сверки — круг «отправил → вернулось переставленным → отправил» раз в секунду, экран
   перерисовывался без конца, буквы в чате терялись (владелец 04–05.12.2026: «буквы не печатаются»). */
export { sameData };

/** Положить запись (новую или правку) — сразу на телефон, на сервер — через полсекунды. То же самое — ничего. */
export function put(circleId, kind, id, data) {
  const c = byId(circleId);
  if (!c) return null;
  const s = slot(circleId);
  const key = `${kind}/${id}`;
  const prev = s.items[key];
  if (prev && !prev.deletedAt && sameData(prev.data, data)) return prev;
  const rec = { kind, id, author: prev?.author || c.me, data, updatedAt: clock.stamp(), deletedAt: null };
  s.items[key] = rec;
  s.pending[key] = rec;
  saveSlot(circleId, s);
  schedulePush();
  return rec;
}

/** Убрать запись: остаётся отметка удаления, чтобы она дошла до второго. */
export function drop(circleId, kind, id) {
  const s = slot(circleId);
  const key = `${kind}/${id}`;
  if (!s.items[key]) return;
  const rec = { ...s.items[key], data: null, updatedAt: clock.stamp(), deletedAt: clock.stamp() };
  s.items[key] = rec;
  s.pending[key] = rec;
  saveSlot(circleId, s);
  schedulePush();
}

export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ---------- Прочитано (только на этом телефоне) ---------- */

export function seenAt(circleId) {
  return (read(SEEN, {}) || {})[circleId] || '';
}

export function markSeen(circleId) {
  const last = items(circleId, 'msg').map((m) => m.data?.at || m.updatedAt).sort().pop();
  if (!last || last <= seenAt(circleId)) return;
  write(SEEN, { ...(read(SEEN, {}) || {}), [circleId]: last });
}

/** Новые сообщения от других: [{ circle, msg }] — свежие сверху. */
export function unread() {
  const out = [];
  for (const c of all()) {
    const seen = seenAt(c.id);
    for (const m of items(c.id, 'msg')) {
      const at = m.data?.at || m.updatedAt;
      if (m.author !== c.me && at > seen) out.push({ circle: c, msg: m, at });
    }
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/** Пришло новое сообщение от другого — карточка/плашка зовут onMessage. */
export function onMessage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* ---------- Обмен с сервером ---------- */

const ready = () => {
  const s = current();
  return !!s?.token && !side.needsChoice(s);
};

function schedulePush() {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => refresh().catch(() => {}), PUSH_DELAY_MS);
}

function setList(list) {
  const me = current()?.userId || null;
  const prev = read(LIST, null);
  if (prev?.userId !== me) checked.clear(); // вошёл другой (или заново) — записи ещё не сверены
  // Номер версии контура растёт с каждым сообщением, а читается только при сверке — по свежему ответу сервера (refresh).
  // В хранилище его не кладём: иначе «список контуров» менялся бы на каждое сообщение и будил всё, что показывает участников.
  const next = { userId: me, list: list.map(({ version, ...circle }) => circle) };
  if (JSON.stringify(prev) !== JSON.stringify(next)) write(LIST, next);
  // Контура больше нет (вышли из пары) — его записи с телефона уходят
  const data = dataState();
  const keep = new Set(list.map((c) => c.id));
  let changed = false;
  for (const id of Object.keys(data)) if (!keep.has(id)) { delete data[id]; changed = true; }
  if (changed) write(DATA, data);
}

async function pull(circleId) {
  let s = slot(circleId);
  const fresh = [];
  for (let guard = 0; guard < 200; guard++) {
    const sent = takeBatch(Object.values(s.pending), MAX_PUSH);
    const res = await requestFn(`${BASE}/${circleId}/sync`, {
      body: { cursor: s.cursor, changes: sent.map(({ kind, id, data, updatedAt, deletedAt }) => ({ kind, id, data, updatedAt, deletedAt })) },
    });
    s = slot(circleId);
    // Отправленное снимаем с очереди, если его не поправили, пока шёл ответ
    for (const r of sent) {
      const key = `${r.kind}/${r.id}`;
      if (s.pending[key]?.updatedAt === r.updatedAt) delete s.pending[key];
    }
    const c = byId(circleId);
    for (const r of res.changes || []) {
      const key = `${r.kind}/${r.id}`;
      if (s.pending[key]) continue; // своя правка новее — уйдёт следующим запросом
      const had = s.items[key];
      s.items[key] = r;
      if (r.kind === 'msg' && !r.deletedAt && !had && c && r.author !== c.me) fresh.push({ circle: c, msg: r });
    }
    s.cursor = res.cursor ?? s.cursor;
    clock.tell(res.now);
    fromServer(() => saveSlot(circleId, s));
    // Есть что дочитать или очередь не вошла в одну пачку — ещё круг
    if (!res.more && (!sent.length || !Object.keys(s.pending).length)) break;
  }
  // Этот чат сейчас на экране — новое сразу «прочитано», в том же такте: экран перерисуется один раз, а не два
  // (сообщение, потом отметка). Батарея и спокойный экран (владелец 04.12.2026)
  if (fresh.length && globalThis.document?.visibilityState !== 'hidden'
    && globalThis.document?.querySelector?.(`.chat__feed[data-circle="${circleId}"]`)) fromServer(() => markSeen(circleId));
  return fresh;
}

/** Сверить с сервером: список контуров, дочитать новое, отправить своё. Нет сети — тихо ждём. */
export async function refresh() {
  if (!ready()) return;
  if (running) return running;
  running = (async () => {
    const list = await requestFn(BASE);
    if (!Array.isArray(list)) return;
    fromServer(() => setList(list));
    const fresh = [];
    for (const c of list) {
      const s = slot(c.id);
      if (c.version > s.cursor || Object.keys(s.pending).length) fresh.push(...await pull(c.id));
      if (!checked.has(c.id)) { checked.add(c.id); onceLoaded.forEach((fn) => fn()); }
    }
    tellFresh(fresh);
  })().finally(() => { running = null; });
  return running;
}

/* Плашка — одна на контур за сверку, а не на каждое сообщение: утром после ночной переписки или на новом
   телефоне (там прочитанного ещё нет) их приходят десятки, и стопка плашек закрывала экран (проверка 04.12.2026).
   Показываем «Срочно», если оно есть, иначе самое свежее; сколько всего новых — видно на карточке «Сегодня». */
function tellFresh(fresh) {
  const seen = (read(SEEN, {}) || {});
  const atOf = (f) => f.msg.data?.at || f.msg.updatedAt;
  const urgent = (f) => f.msg.data?.signal === 'urgent';
  const top = new Map();
  for (const f of fresh) {
    if (atOf(f) <= (seen[f.circle.id] || '')) continue;
    const was = top.get(f.circle.id);
    if (!was || urgent(f) > urgent(was) || (urgent(f) === urgent(was) && atOf(f) > atOf(was))) top.set(f.circle.id, f);
  }
  for (const f of top.values()) for (const fn of listeners) fn(f);
}

/* Дочитать один контур по событию живого канала (js/live/): «в контуре c новое до номера v» — без списка контуров,
   только его записи с того номера, на котором телефон остановился. Уже дочитано — ничего. Идёт сверка — после неё. */
const pulling = new Map(); // circleId → обещание
export function pullOne(circleId, version = 0) {
  if (!ready() || !byId(circleId)) return Promise.resolve();
  if (version && version <= slot(circleId).cursor && !Object.keys(slot(circleId).pending).length) return Promise.resolve();
  if (pulling.has(circleId)) return pulling.get(circleId);
  const job = (async () => {
    if (running) await running.catch(() => {});
    const s = slot(circleId);
    if (version && version <= s.cursor && !Object.keys(s.pending).length) return;
    tellFresh(await pull(circleId));
  })().catch(() => {}).finally(() => pulling.delete(circleId));
  pulling.set(circleId, job);
  return job;
}

/* Действия со связкой — сразу на сервер (нужен интернет). Ответ — свежий список контуров. */
async function act(path, body) {
  const list = await requestFn(path, { body: body ?? {} });
  if (Array.isArray(list)) setList(list);
  return list;
}

export const create = (kind) => act(BASE, { kind });
export const join = (code) => act(`${BASE}/join`, { code });
export const leave = (id) => act(`${BASE}/${id}/leave`);
export const addChild = (id, name) => act(`${BASE}/${id}/children`, { name });
export const renameChild = (id, child, name) => act(`${BASE}/${id}/children/${child}`, { name });
/** Код приглашения. Живой код сервер отдаёт тот же самый (отправленная ссылка остаётся в силе); fresh — новый взамен. */
export const invite = (id, { fresh = false } = {}) => requestFn(`${BASE}/${id}/invite`, { body: fresh ? { fresh: true } : {} });

let pollTimer = null;
let live = false;
const chatOpen = () => /^#\/us(\?|$)/.test(globalThis.location?.hash || '');
const visible = () => globalThis.document?.visibilityState !== 'hidden';
// Живой канал открыт (js/live/) — сервер сам скажет о новом; опрос остаётся только запасным, раз в 5 минут
const SAFETY_MS = 5 * 60_000;

/** Живой канал открылся или закрылся (js/live/live.js): опрос — запасной или обычный. */
export function setLive(on) {
  if (live === !!on) return;
  live = !!on;
  if (!started) return;
  clearTimeout(pollTimer);
  pollTimer = visible() ? setTimeout(wake, live ? SAFETY_MS : chatOpen() ? FAST_MS : POLL_MS) : null;
}

/** Сверить сейчас и назначить следующую: канал открыт — запасная через 5 минут; нет — чат на экране через 5 секунд,
    иначе через 30; свёрнуто — не назначать. */
export function wake() {
  clearTimeout(pollTimer);
  pollTimer = null;
  if (!visible()) return;
  refresh().catch(() => {});
  pollTimer = setTimeout(wake, live ? SAFETY_MS : chatOpen() ? FAST_MS : POLL_MS);
}

/** Включить обмен: при старте, при возврате в приложение, при переходе в «Мы», при появлении сети и по пушу. */
export function start() {
  if (started) return;
  started = true;
  wake();
  globalThis.document?.addEventListener('visibilitychange', wake);
  globalThis.addEventListener?.('online', wake);
  // Зашли в «Мы» без живого канала — сразу свежее и частый шаг; с каналом новое и так приходит само
  globalThis.addEventListener?.('hashchange', () => { if (chatOpen() && !live) wake(); });
}

/** Подписка на правки хранилища — для привязки счётчиков целей к привычкам (goals-model.js). */
export const watchStore = (fn) => subscribe(fn);

/** Для проверок. */
export function _useRequest(fn) {
  requestFn = fn || request;
}
