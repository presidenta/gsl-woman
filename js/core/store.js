import { STORAGE_PREFIX } from '../config.js';

/* ХРАНИЛИЩЕ: ключ → значение в localStorage, с подпиской на изменения.

   Почему localStorage, а не IndexedDB: данных мало (настройки и записи за многие месяцы — десятки килобайт),
   а синхронное чтение делает экраны простыми — без ожидания перед каждой отрисовкой. Весь доступ к
   хранению идёт через этот файл: понадобится IndexedDB или сервер — меняется только он.

   localStorage бывает недоступен (приватное окно, запрет сайта, переполнение) и тогда бросает исключение.
   Приложение не должно падать из-за этого: при отказе значения живут в памяти до закрытия страницы. */

const memory = new Map();
/* Что не поместилось на диск (место кончилось): верное значение — в памяти, на диске лежит старое. Раньше чтение и тогда
   брало диск, и отметка исчезала с экрана сразу после нажатия (27.12.2026). Место появится — допишется само. */
const unsaved = new Set();
const listeners = new Set();

function storage() {
  try {
    const s = globalThis.localStorage;
    if (!s) return null;
    const probe = STORAGE_PREFIX + '__probe';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

let backend = storage();

/** Строка ключа: с диска, а если там старое или ничего — из памяти; нет нигде — null. */
function rawOf(full) {
  let raw = null;
  if (backend && !unsaved.has(full)) {
    try {
      raw = backend.getItem(full);
    } catch {
      raw = null;
    }
  }
  return raw ?? memory.get(full) ?? null;
}

/** Положить строку на диск. Не поместилась — запомнить, что верное значение пока только в памяти. */
function toDisk(full, raw) {
  if (!backend) return;
  try {
    backend.setItem(full, raw);
    unsaved.delete(full);
  } catch {
    unsaved.add(full);
  }
}

/* УЧЁТ ПРОЧИТАННОГО. Блок экрана, пока строится, читает ключи — и хранилище запоминает какие. Так экран узнаёт, что
   именно показывает: запись в ключ, которого блок не читал, блока не касается (js/ui/live.js, main.js). Учёт
   автоматический — никто не перечисляет зависимости руками и не может забыть одну из них. Вложенный блок собирает
   ключи в свой набор, а не во внешний. */
const scopes = [];

/** Выполнить fn и вернуть { value, keys }: что вернула и какие ключи при этом прочитала. */
export function track(fn) {
  const keys = new Set();
  scopes.push(keys);
  try {
    return { value: fn(), keys };
  } finally {
    scopes.pop();
  }
}

/** Выполнить fn, не записывая прочитанное ни в чей набор: действие само следит за своими изменениями. */
export function untracked(fn) {
  scopes.push(null);
  try {
    return fn();
  } finally {
    scopes.pop();
  }
}

/** Прочитать значение; нет или испорчено — fallback. */
export function read(key, fallback = null) {
  scopes[scopes.length - 1]?.add(key);
  const raw = rawOf(STORAGE_PREFIX + key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/* Откуда запись: со своих рук (нажатие, ввод) или с сервера (сверка, чат, дети). Подписчик получает это вторым
   аргументом — экран может подождать с перерисовкой, пока человек печатает или листает (main.js, владелец 04.12.2026:
   «сайт дёргается… переписывался только когда есть какие-то перемены»). */
let serverDepth = 0;

/** Записи внутри fn пришли с сервера: подписчики узнают { server: true }. */
export function fromServer(fn) {
  serverDepth++;
  try {
    return fn();
  } finally {
    serverDepth--;
  }
}

/* ОБЩИЙ РАЗОБРАННЫЙ ВИД — для больших ключей, которые читают сотни раз за одну отрисовку (записи пары и семьи: лента
   чата спрашивает реакции, имена и отметки у каждого из 200 сообщений). read() каждый раз разбирает строку заново —
   на 400 КБ записей это 2 мс на компьютере и до 10 мс на телефоне, а лента делала так 400 раз: экран вставал на
   несколько секунд и не листался (владелец 09.12.2026: «окно зависает, крутится кружочек»). Здесь строка разбирается
   один раз после каждой записи; следующее чтение берёт готовое.
   Договор: полученное НЕ МЕНЯТЬ — это одно значение на всех. Кто собирается править и записывать — берёт read(). */
const shared = new Map(); // полный ключ → разобранное значение
const dropShared = (full) => (full === undefined ? shared.clear() : shared.delete(full));
// Ключ поменяли в другой вкладке — готовое устарело
globalThis.addEventListener?.('storage', (e) => dropShared(e.key ?? undefined));

/** Прочитать значение только для чтения (см. договор выше); нет или испорчено — fallback. */
export function readShared(key, fallback = null) {
  scopes[scopes.length - 1]?.add(key);
  const full = STORAGE_PREFIX + key;
  if (!shared.has(full)) {
    const raw = rawOf(full);
    let value;
    try { value = raw === null ? undefined : JSON.parse(raw); } catch { value = undefined; }
    shared.set(full, value);
  }
  const v = shared.get(full);
  return v === undefined ? fallback : v;
}

/** Записать значение и сообщить подписчикам, какой ключ изменился. То же самое значение — ни записи, ни сообщения:
    пустая перерисовка дёргает экран и тратит батарею. */
export function write(key, value) {
  if (writeQuiet(key, value)) emit(key, { server: serverDepth > 0 });
}

/** Записать, не будя подписчиков: служебное значение, которое экран не меняет (метка времени «видели часы»). Такая
    запись внутри отрисовки, да ещё с «будящим» write, запускала перерисовку по кругу: экран мигал 140 раз в секунду, и
    ни одно нажатие не доходило до кнопки (18.11.2026, срок доступа у владельца). */
export function writeQuiet(key, value) {
  const full = STORAGE_PREFIX + key;
  const raw = JSON.stringify(value);
  // Сверяем с тем, что лежит на диске (его могла поменять другая вкладка); диска нет — с памятью
  const was = backend && !unsaved.has(full) ? onDisk(full) : memory.get(full);
  if (was === raw) return false; // то же самое — диск не трогаем
  memory.set(full, raw);
  dropShared(full);
  toDisk(full, raw);
  // Что раньше не поместилось — попробовать ещё раз: место могло освободиться
  for (const k of [...unsaved]) if (k !== full) toDisk(k, memory.get(k));
  return true;
}

function onDisk(full) {
  try { return backend.getItem(full) ?? undefined; } catch { return undefined; }
}

/** Удалить один ключ. */
export function remove(key) {
  const full = STORAGE_PREFIX + key;
  memory.delete(full);
  unsaved.delete(full);
  dropShared(full);
  if (backend) {
    try {
      backend.removeItem(full);
    } catch {
      // нечего делать: в памяти уже удалено
    }
  }
  emit(key);
}

/** Стереть всё СВОЁ (только с нашей приставкой — у соседей по адресу свои данные). */
export function clearAll() {
  for (const k of [...memory.keys()]) if (k.startsWith(STORAGE_PREFIX)) memory.delete(k);
  unsaved.clear();
  dropShared();
  if (backend) {
    try {
      const mine = [];
      for (let i = 0; i < backend.length; i++) {
        const k = backend.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) mine.push(k);
      }
      mine.forEach((k) => backend.removeItem(k));
    } catch {
      // хранилище недоступно — в памяти уже чисто
    }
  }
  emit('*');
}

/** Подписка на изменения: fn(key, { server }) — server: запись пришла с сервера. Возвращает отписку. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(key, meta = {}) {
  listeners.forEach((fn) => {
    try {
      fn(key, meta);
    } catch (err) {
      console.error(err);
    }
  });
}

/** Только для тестов: подменить хранилище (в node его нет). */
export function _useBackend(fake) {
  backend = fake;
  memory.clear();
  unsaved.clear();
  dropShared();
}
