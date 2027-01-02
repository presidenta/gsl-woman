import { sameData } from '../circles/circles.js';
import { read, writeQuiet } from '../core/store.js';
import { current, request } from '../account/session.js';
import { langData } from '../program/source.js';
import { myMarks, KEY_NAME as INTIM_KEY } from '../intim/map.js';
import { anketaLang } from './texts.js';
import { upgrade } from './upgrade.js';

/* ДАННЫЕ «ЕДИНОЙ АНКЕТЫ ПАРТНЁРА» в приложении (README.md). Ответы — на телефоне (ключ anketa: { answers, at }) и
   копия на сервере (POST /api/gsl/anketa): итог считает сервер, у второго человека — свой телефон. Пишется тихо
   (writeQuiet): анкета не перерисовывает экран на каждое нажатие. Без сети ответы ждут на телефоне (sent: false) и
   уходят при следующем открытии анкеты.

   Без повторов (владелец 26.11.2026): интим — отметки «Карты желаний» (intim/map.js), на сервер уходят вместе с
   ответами. */

const KEY = 'anketa';
const SEND_DELAY = 1500;

/** Анкета своей части с сервера (поле anketa программы); программа ещё не пришла — null. */
export const formOf = (lang) => langData(lang)?.anketa || null;

/* Чья анкета на этом телефоне (398): вошёл другой человек — прежняя ему не показывается и в его кабинет не уходит.
   Записи до 398 — без подписи: они того, кто вошёл. */
const whose = () => current()?.userId || null;

function local() {
  const raw = read(KEY, null);
  const v = raw?.owner && whose() && raw.owner !== whose() ? null : raw;
  // Ответы до новой анкеты (28.12.2026) — сразу по новой анкете; запишется со следующей правкой
  const form = formOf(anketaLang());
  const { answers, old } = upgrade(v?.answers && typeof v.answers === 'object' ? v.answers : {}, form || {});
  return {
    answers, old: { ...v?.old, ...old }, v: form?.version || v?.v, sent: v?.sent !== false, link: v?.link || null,
    shareIntim: v?.shareIntim === true, fresh: v === null || v.fresh === true,
  };
}
const saveLocal = (next) => writeQuiet(KEY, { ...next, owner: whose() });

export const get = (key) => local().answers[key];

let edits = 0; // счётчик своих правок: ответ сервера на прежнюю отправку не помечает новую правку отправленной
let timer = null;
let sentHook = null;
/** Позвать, когда новые ответы дошли до сервера: заполняющий по чужой ссылке сразу видит совпадения (screens/anketa/). */
export const onSent = (fn) => { sentHook = fn; };
// Связь вернулась — неотправленное уходит сразу, а не при следующем открытии анкеты (28.12.2026)
globalThis.addEventListener?.('online', () => { if (current() && !local().sent) later(); });
const later = () => {
  clearTimeout(timer);
  timer = setTimeout(() => { send().then(() => sentHook?.()).catch(() => {}); }, SEND_DELAY);
  timer?.unref?.(); // в проверках (node) таймер не держит процесс
};

/* Показывать свои интимные ответы тем, кто заполнил анкету по моей ссылке (владелец 08.12.2026: «участник проекта —
   только когда даёт согласие; не даёт — люди видят основные ответы, интимные под грифом»). Паре видно всегда. */
export const shareIntim = () => local().shareIntim;
export function setShareIntim(on) {
  edits += 1;
  saveLocal({ ...local(), shareIntim: !!on, sent: false });
  later();
}

/** Что уходит на сервер: свои ответы, отметки карты (все, с «−») и согласие показывать интим гостям. */
export function payload() {
  const s = local();
  const answers = { ...s.answers };
  // v — по какой анкете ответы, old — прежние ответы: сервер хранит их рядом (28.12.2026)
  const extra = { ...(s.v ? { v: s.v } : {}), ...(Object.keys(s.old).length ? { old: s.old } : {}) };
  // Карты на этом телефоне ещё нет (новый телефон, копия не пришла) — отметки не шлём: сервер оставит прежние
  return read(INTIM_KEY, null) === null ? { answers, shareIntim: s.shareIntim, ...extra } : { answers, intim: myMarks(), shareIntim: s.shareIntim, ...extra };
}

export function set(key, value) {
  const s = local();
  const answers = { ...s.answers };
  if (value === undefined) delete answers[key];
  else answers[key] = value;
  edits += 1;
  saveLocal({ ...s, answers, sent: false });
  later();
}

/* НОВЫЙ ТЕЛЕФОН ИЛИ БРАУЗЕР (fresh: анкета здесь ещё ни разу не сверялась). Сервер хранит анкету целиком: пришло новое —
   прежнее заменено. Поэтому первым делом берём ответы с сервера и кладём поверх то, что успели ввести здесь, — иначе одна
   дата, вписанная в новом браузере, стирала бы всю анкету (найдено 27.12.2026). */
const ofServer = () => request('/api/gsl/anketa');
const merged = (s, remote) => ({
  ...s, answers: { ...(remote?.answers?.answers || {}), ...s.answers },
  shareIntim: s.shareIntim || remote?.answers?.shareIntim === true, fresh: false,
});

/** Отправить ответы на сервер (если есть неотправленное или force). */
export async function send(force = false) {
  if (local().sent && !force) return;
  const who = whose();
  if (local().fresh) {
    const remote = await ofServer();
    if (who !== whose()) return; // пока ждали, вошёл другой человек
    saveLocal(merged(local(), remote));
  }
  const mine = edits;
  await request('/api/gsl/anketa', { body: payload() });
  if (mine === edits && who === whose()) saveLocal({ ...local(), sent: true }); // поменяли, пока отправлялось, — уйдёт следующей отправкой
}

/** Кнопка «Сохранить»: отправить сейчас. false — до сервера не дошло (ответы на телефоне, уйдут позже). */
export async function saveNow() {
  try { await send(true); return true; } catch { return false; }
}

/** Свериться с сервером: на телефоне пусто, а на сервере есть (другой телефон или анкета по ссылке до регистрации) —
    взять с сервера; неотправленное — отправить. Вернёт true, если ответы сменились. */
export async function pull() {
  const who = whose();
  const remote = await ofServer();
  if (who !== whose()) return false; // пока ждали, вошёл другой человек — ответ не его
  const s = local(); // после ответа сервера: пока ждали, могли что-то вписать
  if (remote?.link && remote.link !== s.link) saveLocal({ ...local(), link: remote.link });
  const theirs = remote?.answers?.answers || {};
  let changed = false;
  if (s.fresh) {
    saveLocal(merged(local(), remote));
    changed = Object.keys(theirs).some((k) => !(k in s.answers));
  }
  if (!s.sent) { await send(); return changed; }
  // Согласие на новом телефоне — с сервера (там оно уже есть, а здесь ещё «нет»)
  if (remote?.answers?.shareIntim === true && !local().shareIntim) saveLocal({ ...local(), shareIntim: true });
  /* Здесь всё отправлено, а на сервере другое — значит, ответили на другом устройстве или по присланной ссылке (member.js):
     берём оттуда, иначе следующая правка здесь стёрла бы те ответы (02.01.2027). */
  if (Object.keys(theirs).length && !sameData(theirs, s.answers)) {
    saveLocal({ ...local(), answers: theirs, sent: true });
    return true;
  }
  // Карта могла измениться в своём разделе — сервер должен видеть свежие отметки
  // Карты на телефоне ещё нет (не пришла из копии, sync/) — не шлём: иначе стёрли бы отметки на сервере
  const marks = myMarks();
  // Сравнение без учёта порядка полей: сервер (jsonb) возвращает их переставленными — иначе слали бы каждый раз
  const intimDiffers = read(INTIM_KEY, null) !== null && !sameData(remote?.answers?.intim || {}, marks);
  if (intimDiffers) await send(true);
  return changed;
}

/* СВОИ ДАННЫЕ РОЖДЕНИЯ — НА ЛЮБОМ ЭКРАНЕ (398, владелец 27.12.2026: «куда делись результаты Пифагора, Ладини, Human
   Design»). Раньше анкету с сервера брали только сама анкета и настройки, а «Разбор по дате рождения» и общие карты пары в
   новом браузере видели пустоту. Теперь анкеты здесь ещё нет — приложение берёт её само, при открытии. onChange — ответы
   пришли. Есть на телефоне — запросов нет; нет сети — попробуем снова не раньше чем через 30 секунд. */
let asked = { who: null, at: 0, done: false };
export function ensure(onChange) {
  const who = whose();
  if (!who) return;
  if (asked.who !== who) asked = { who, at: 0, done: false };
  const s = local();
  if (asked.done || (!s.fresh && Object.keys(s.answers).length) || Date.now() - asked.at < 30_000) return;
  const mine = asked;
  mine.at = Date.now();
  pull().then((changed) => { mine.done = true; if (changed && mine.who === whose()) onChange?.(); }).catch(() => {});
}

/** Для файла копии (js/backup/archive.js): свои ответы или null, если пусто. */
export const forCopy = () => (Object.keys(local().answers).length ? { answers: local().answers } : null);

/** Вернуть из файла копии ответы, которых сейчас нет; что есть — остаётся. Новый телефон — сначала взять с сервера, чтобы
    старое из файла не легло поверх нового. Вернёт, сколько ответов вернулось. */
export async function fromCopy(v) {
  if (!v?.answers || typeof v.answers !== 'object' || Array.isArray(v.answers)) return 0;
  if (local().fresh) await pull();
  const s = local();
  const theirs = upgrade(v.answers, formOf(anketaLang()) || {}).answers; // файл мог быть сохранён до новой анкеты
  const extra = Object.keys(theirs).filter((k) => !(k in s.answers));
  if (!extra.length) return 0;
  edits += 1;
  saveLocal({ ...s, answers: { ...s.answers, ...Object.fromEntries(extra.map((k) => [k, theirs[k]])) }, sent: false });
  await send().catch(() => {}); // без сети — уйдёт позже
  return extra.length;
}

/** Известно ли, что в анкете: до сверки с сервером «пусто» значит «ещё не пришло», а не «стёрто» (together/share.js). */
export function known() {
  const s = local();
  return !s.fresh && (Object.keys(s.answers).length > 0 || (asked.done && asked.who === whose()));
}

/** Адрес страницы гостя: всегда сайт GSL (из APK и с ПК ссылка та же); на своём стенде (localhost) — этот же сайт. */
const SITE = 'https://presidenta.github.io/gsl-woman/';
const base = () => {
  const here = globalThis.location;
  return /^(localhost|127\.0\.0\.1)$/.test(here?.hostname || '') ? here.href.split('#')[0] : SITE;
};
export const linkUrl = (token) => new URL(`anketa.html#${token}`, base()).href;

/** Моя постоянная ссылка-приглашение. */
export async function link() {
  const s = local();
  if (s.link) return linkUrl(s.link);
  const { token } = await request('/api/gsl/anketa/link', { body: {} });
  saveLocal({ ...local(), link: token });
  return linkUrl(token);
}

// Подписи итога — на языке приложения (сервер: ?lang=, 26.11.2026)
export const results = () => request(`/api/gsl/anketa/results?lang=${anketaLang()}`);
/** «Готово»: заполнил(а) по чужой ссылке — отправителю уйдёт второе уведомление. */
export const finish = (id) => request(`/api/gsl/anketa/guests/${id}/done`, { body: {} });
export const hide = (id) => request(`/api/gsl/anketa/guests/${id}/hide`, { body: {} });
/** Разделы ответов: пара, знакомства, другие; новые — в «Других» (владелец 01.12.2026; сервер, миграции 039–040). */
export const GROUPS = ['partner', 'meet', 'other'];
/** Перенести человека в раздел итога. */
export const group = (id, grp) => request(`/api/gsl/anketa/guests/${id}/group`, { body: { group: grp } });
/** Открыть (закрыть) свои интимные ответы именно этому человеку — на его просьбу «Попросить открыть» (22.12.2026). */
export const intimFor = (id, open) => request(`/api/gsl/anketa/guests/${id}/intim`, { body: { open } });
export const KEY_NAME = KEY;
