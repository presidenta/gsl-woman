import { read, remove } from '../core/store.js';
import { FALLBACK_LANG } from '../config.js';
import { request } from '../account/session.js';
import * as side from '../side/side.js';
import * as idb from './disk.js';

/* ОТКУДА БЕРЁТСЯ ПРОГРАММА. Сайт открытый, а программа платная, поэтому в коде сайта её нет: она
   лежит на сервере «Кванта» (server/src/woman/program/ в planner) и приходит только вошедшей.

   Пришла один раз — хранится на телефоне: дальше приложение работает без интернета, а при каждом открытии с сетью
   сверяет отпечаток version и забирает правку, если она вышла. Сразу три языка — чтобы переключать язык и без сети.
   Выход из аккаунта стирает копии.

   У каждой части GSL (W+M)⁺ своя программа (/api/woman/program или /api/men/program, side/side.js) и своя копия на
   телефоне. Программа другой части за свою не
   считается. Лежат копии в IndexedDB (disk.js). Обе хранятся рядом (владелец 22.11.2026: «переключаться мгновенно, без всяких других страничек») —
   раньше копия была одна на обе части, и при смене части приложение показывало экран входа, пока качало другую. */

const sideOf = (c) => c?.side || 'woman'; // копия без отметки — женская: так было до мужской части
const PARTS = ['woman', 'man'];

const slots = { woman: null, man: null };
let disk = idb;

/** Поднять копии с телефона — один раз, до запуска приложения (js/boot.js). Прежние копии из общего хранилища (ключи
    program и program-man, до 402) переезжают и освобождают место; нет IndexedDB — остаются, где были. */
export async function restore() {
  for (const part of PARTS) {
    const saved = await disk.get(part).catch(() => null);
    if (saved?.langs) slots[part] = saved;
  }
  for (const key of ['program', 'program-man']) {
    const old = read(key, null);
    if (!old) continue;
    const part = sideOf(old);
    if (old.langs && !slots[part]) {
      slots[part] = old;
      if (!await keep(part)) continue;
    }
    remove(key);
  }
}

/** Записать копию на телефон; не вышло — программа остаётся в памяти до закрытия и придёт с сервера снова. */
const keep = (part) => disk.put(part, slots[part]).then(() => true, () => false);

const mine = () => side.get() || 'woman';

/** Программа части (по умолчанию — открытой) уже на телефоне. */
export function loaded(which = mine()) {
  return !!slots[which]?.langs;
}

/** { months, weeks } на языке; нет такого — на основном; не загружена — null. */
export function langData(lang) {
  if (!loaded()) return null;
  const { langs } = slots[mine()];
  return langs[lang] || langs[FALLBACK_LANG] || null;
}

/** Сверить с сервером программу части (по умолчанию — открытой). Вернёт true, если текст сменился. Отказ сервера
    или сети — исключение. */
export async function refresh(which = mine()) {
  // have — что уже есть: то же самое — сервер отвечает одной строкой, а не присылает все 4,5 МБ на каждое открытие
  const have = slots[which]?.version;
  const p = await request(`${side.apiOf(which)}/program${have ? `?have=${encodeURIComponent(have)}` : ''}`);
  if (p?.same && p.version === have) return false;
  if (!p?.langs) throw new Error('program: пустой ответ');
  if (slots[which]?.version === p.version) return false;
  slots[which] = { version: p.version, langs: p.langs, side: which };
  await keep(which);
  return true;
}

/** Стереть копии обеих частей (выход из аккаунта). */
export function forget() {
  slots.woman = null;
  slots.man = null;
  remove('program');
  remove('program-man');
  return disk.clear().catch(() => {});
}

/** Для проверок: подставить программу без сервера — в копию той части, что отмечена в ней (без отметки — женская);
    null — стереть обе. */
export function _use(program) {
  if (!program) {
    slots.woman = null;
    slots.man = null;
    return;
  }
  slots[sideOf(program)] = program;
}

/** Для проверок: подменить хранилище копий { get, put, clear }. */
export function _useDisk(fake) {
  disk = fake || idb;
}
