import { request, current } from '../account/session.js';
import { getLang } from '../core/i18n.js';
import { subscribe } from '../core/store.js';
import { box } from '../program/disk.js';

/* ЗАКРЫТЫЕ МАТЕРИАЛЫ: книги, расшифровки карт рождения и анкеты (README.md; владелец 31.12.2026: «книги вообще не должны
   скачиваться с сайта»). Сайт открытый, поэтому текста в его коде нет: он лежит на сервере и приходит пакетами только
   вошедшему с открытым доступом (planner src/gsl/library/). Пришёл один раз — хранится на телефоне и читается без сети;
   вышли из аккаунта — стирается.

   Пакет — книга или раздел на одном языке. Глава под закрытым замком приходит без текста, с пометкой closed; открыли её
   ключом — пакет приходит заново (refresh). */

const THREE = ['ru', 'ua', 'en'];
const PACKS = {
  chapman: ['ru', 'ua'], valyaevawoman: ['ru', 'ua'], valyaevawife: ['ru', 'ua'], valyaevamama: ['ru', 'ua'], valyaevacrisis: ['ru', 'ua'],
  kidsheart: ['ru', 'ua'],
  sheets: THREE, // анкеты по книгам, практики, истории участниц, «Шёпот» — короткое, нужное экранам сразу
  charts: THREE, 'quiz-self': THREE, 'quiz-observe': THREE,
};
const INDEX = 'index'; // { пакет.язык: отпечаток } — что лежит на телефоне

let disk = box('gsl-woman-library', 'packs');
let memory = {}; // открытое в этот раз: { 'chapman.ru': данные }
let index = null;
const going = new Map();
const listeners = new Set();

const langOf = (pack, lang) => (PACKS[pack].includes(lang) ? lang : 'ru');
const idOf = (pack, lang = getLang()) => `${pack}.${langOf(pack, lang)}`;

/** Подписка: пришёл новый или исправленный пакет. */
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const changed = () => listeners.forEach((fn) => fn());

/** Данные пакета на языке; ещё не загружен — null. */
export const get = (pack, lang) => memory[idOf(pack, lang)] || null;

/** Все ли пакеты уже в руках. */
export const ready = (packs, lang) => packs.every((p) => get(p, lang));

async function known() {
  index ??= (await disk.get(INDEX).catch(() => null)) || {};
  return index;
}

/* Пакет с сервера: в память и на телефон. Не поместился на телефон — работает до закрытия и придёт снова. */
async function fetchPack(id) {
  const person = current()?.userId;
  const p = await request(`/api/gsl/library/${id.replace('.', '/')}`);
  if (!p?.data) throw new Error('library: пустой ответ');
  if (person !== current()?.userId) throw new Error('library: вышли'); // пока шёл ответ, вышли из аккаунта
  memory[id] = p.data;
  await known();
  try {
    await disk.put(id, p.data);
    index[id] = p.version;
    await disk.put(INDEX, index);
  } catch { delete index[id]; }
}

function one(id) {
  if (memory[id]) return Promise.resolve();
  if (!going.has(id)) {
    going.set(id, (async () => {
      const saved = id in await known() ? await disk.get(id).catch(() => null) : null;
      if (saved) memory[id] = saved;
      else await fetchPack(id);
    })().finally(() => going.delete(id)));
  }
  return going.get(id);
}

/** Поднять пакеты: с телефона, а нет их там — с сервера. Нет ни копии, ни сети — исключение. */
export const load = (packs, lang) => Promise.all(packs.map((p) => one(idOf(p, lang))));

/* Нужен прямо сейчас, а экран из-за него ждать не должен: принести и сообщить. Не вышло — не чаще раза в полминуты. */
const asked = new Map();
export function want(pack, lang) {
  const id = idOf(pack, lang);
  if (memory[id] || Date.now() - (asked.get(id) || 0) < 30_000) return;
  asked.set(id, Date.now());
  one(id).then(changed, () => {});
}

/** Лист из пакета sheets: 'checks' | 'practices' | 'stories' | 'whisper'; ещё не пришёл — null, придёт — экран обновится. */
export function sheet(name, lang) {
  const all = get('sheets', lang);
  if (!all) want('sheets', lang);
  return all?.[name] || null;
}

/** До запуска приложения (js/boot.js): листы — с телефона в память, экраны спрашивают их сразу. */
export async function restore() {
  const ids = Object.keys(await known()).filter((id) => id.startsWith('sheets.'));
  await Promise.all(ids.map((id) => one(id).catch(() => {})));
}

/* Сверка с сервером: что сменилось (правка текста, открытый или закрытый замок) — забрать; чего нет на языке приложения —
   тоже, чтобы раздел открылся и без сети. По одному: не мешать тому, что человек делает сейчас. */
let checking = null;
let again = false;
export function refresh() {
  if (checking) { again = true; return checking; }
  checking = check().catch(() => {}).finally(() => {
    checking = null;
    if (again) { again = false; refresh(); }
  });
  return checking;
}

async function check() {
  if (!current()) return;
  const { versions } = await request('/api/gsl/library');
  await known();
  const mine = new Set(Object.keys(PACKS).map((p) => idOf(p)));
  for (const [id, version] of Object.entries(versions)) {
    if (index[id] === version || !(id in index || mine.has(id))) continue;
    const seen = Boolean(memory[id]);
    await fetchPack(id);
    if (!seen) delete memory[id]; // положили про запас — в памяти держать незачем
    changed();
  }
}

/** Стыковка в main.js: сверка при возвращении связи, при смене языка и замков (при открытии — loadProgram). */
export function start() {
  globalThis.addEventListener?.('online', () => { asked.clear(); refresh(); });
  let lang = getLang();
  subscribe((key) => {
    if (key === 'locks' || (key === 'settings' && getLang() !== lang)) refresh();
    lang = getLang();
  });
}

/** Стереть всё (выход из аккаунта). */
export function forget() {
  memory = {};
  index = {};
  asked.clear();
  return disk.clear().catch(() => {});
}

/** Для проверок: подставить пакеты { 'chapman.ru': данные } и хранилище копий { get, put, clear }. */
export function _use(packs, fake) {
  memory = packs || {};
  if (fake) { disk = fake; index = null; }
}
