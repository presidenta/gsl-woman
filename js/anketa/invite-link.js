import { writeQuiet } from '../core/store.js';
import { current } from '../account/session.js';

/* Ссылка на чужую анкету, пришедшая до входа (invite.js): запомнить на телефоне и убрать из адреса. */

export const KEY = 'anketa-invite';
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

/** Ссылка из того, что вставили: вся ссылка, текст с ней или она одна. */
export function tokenFrom(text) {
  const s = String(text || '').trim();
  const t = /anketa\.html#([A-Za-z0-9_-]+)/.exec(s)?.[1] || s;
  return TOKEN.test(t) ? t : null;
}

export function keep(token) {
  writeQuiet(KEY, { token, at: Date.now(), owner: current()?.userId || null });
}

/** Пришли по #/anketa?from=<ссылка>: запомнить и убрать её из адреса. */
export function takeInviteLink() {
  const token = tokenFrom(/^#\/?anketa\?from=([\w-]+)/.exec(location.hash)?.[1]);
  if (!token) return;
  keep(token);
  history.replaceState(null, '', `${location.pathname}${location.search}#/anketa`);
}
