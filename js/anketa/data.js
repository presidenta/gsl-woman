import { sameData } from '../circles/circles.js';
import { read, writeQuiet } from '../core/store.js';
import { request } from '../account/session.js';
import { langData } from '../program/source.js';
import { myMarks, KEY_NAME as INTIM_KEY } from '../intim/map.js';
import { anketaLang } from './texts.js';

/* ДАННЫЕ «ЕДИНОЙ АНКЕТЫ ПАРТНЁРА» в приложении (README.md). Ответы — на телефоне (ключ anketa: { answers, at }) и
   копия на сервере (POST /api/gsl/anketa): итог считает сервер, у второго человека — свой телефон. Пишется тихо
   (writeQuiet): анкета не перерисовывает экран на каждое нажатие. Без сети ответы ждут на телефоне (sent: false) и
   уходят при следующем открытии анкеты.

   Без повторов (владелец 26.11.2026): интим — отметки «Карты желаний» (intim/map.js), на сервер уходят вместе с
   ответами. Языки любви из анкеты убраны (владелец 05.12.2026: «там она и так перегружена») — их итог пары живёт в
   «Мы → Пара → Анкеты» (together/). */

const KEY = 'anketa';
const SEND_DELAY = 1500;

/** Анкета своей части с сервера (поле anketa программы); программа ещё не пришла — null. */
export const formOf = (lang) => langData(lang)?.anketa || null;

function local() {
  const v = read(KEY, null);
  return {
    answers: v?.answers && typeof v.answers === 'object' ? v.answers : {}, sent: v?.sent !== false, link: v?.link || null,
    shareIntim: v?.shareIntim === true,
  };
}
const saveLocal = (next) => writeQuiet(KEY, next);

export const get = (key) => local().answers[key];

let timer = null;
const later = () => {
  clearTimeout(timer);
  timer = setTimeout(() => { send().catch(() => {}); }, SEND_DELAY);
  timer?.unref?.(); // в проверках (node) таймер не держит процесс
};

/* Показывать свои интимные ответы тем, кто заполнил анкету по моей ссылке (владелец 08.12.2026: «участник проекта —
   только когда даёт согласие; не даёт — люди видят основные ответы, интимные под грифом»). Паре видно всегда. */
export const shareIntim = () => local().shareIntim;
export function setShareIntim(on) {
  saveLocal({ ...local(), shareIntim: !!on, sent: false });
  later();
}

/** Что уходит на сервер: свои ответы, отметки карты (все, с «−») и согласие показывать интим гостям. */
export function payload() {
  const s = local();
  const answers = { ...s.answers };
  // Карты на этом телефоне ещё нет (новый телефон, копия не пришла) — отметки не шлём: сервер оставит прежние
  return read(INTIM_KEY, null) === null ? { answers, shareIntim: s.shareIntim } : { answers, intim: myMarks(), shareIntim: s.shareIntim };
}

export function set(key, value) {
  const s = local();
  const answers = { ...s.answers };
  if (value === undefined) delete answers[key];
  else answers[key] = value;
  saveLocal({ ...s, answers, sent: false });
  later();
}

/** Отправить ответы на сервер (если есть неотправленное или force). */
export async function send(force = false) {
  const s = local();
  if (s.sent && !force) return;
  await request('/api/gsl/anketa', { body: payload() });
  saveLocal({ ...local(), sent: true });
}

/** Свериться с сервером: на телефоне пусто, а на сервере есть (другой телефон или анкета по ссылке до регистрации) —
    взять с сервера; неотправленное — отправить. Вернёт true, если ответы сменились. */
export async function pull() {
  const s = local();
  const remote = await request('/api/gsl/anketa');
  if (remote?.link && remote.link !== s.link) saveLocal({ ...local(), link: remote.link });
  if (!s.sent) { await send(); return false; }
  // Согласие на новом телефоне — с сервера (там оно уже есть, а здесь ещё «нет»)
  if (remote?.answers?.shareIntim === true && !s.shareIntim) saveLocal({ ...local(), shareIntim: true });
  const mine = Object.keys(s.answers).length;
  const theirs = remote?.answers?.answers || {};
  if (!mine && Object.keys(theirs).length) {
    saveLocal({ ...local(), answers: theirs, sent: true });
    return true;
  }
  // Карта могла измениться в своём разделе — сервер должен видеть свежие отметки
  // Карты на телефоне ещё нет (не пришла из копии, sync/) — не шлём: иначе стёрли бы отметки на сервере
  const marks = myMarks();
  // Сравнение без учёта порядка полей: сервер (jsonb) возвращает их переставленными — иначе слали бы каждый раз
  const intimDiffers = read(INTIM_KEY, null) !== null && !sameData(remote?.answers?.intim || {}, marks);
  if (intimDiffers) await send(true);
  return false;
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
export const hide = (id) => request(`/api/gsl/anketa/guests/${id}/hide`, { body: {} });
/** Разделы ответов: пара, знакомства, другие; новые — в «Других» (владелец 01.12.2026; сервер, миграции 039–040). */
export const GROUPS = ['partner', 'meet', 'other'];
/** Перенести человека в раздел итога. */
export const group = (id, grp) => request(`/api/gsl/anketa/guests/${id}/group`, { body: { group: grp } });
/** Открыть (закрыть) свои интимные ответы именно этому человеку — на его просьбу «Попросить открыть» (22.12.2026). */
export const intimFor = (id, open) => request(`/api/gsl/anketa/guests/${id}/intim`, { body: { open } });
export const KEY_NAME = KEY;
