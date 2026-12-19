import { h } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { request } from '../account/session.js';

/* «В ГЛАВНОЕ МЕНЮ» — один образец во всех приложениях: GSL, «Квант», GoldenFit (владелец 19.12.2026: «везде по
   одному образцу… под фотографией и номером кабинета — кнопка, которая возвращает в главное меню»).
   Фото, «Имя • № N» и под ними золотая строка «← В главное меню» с мягкой подсветкой; нажатие в любом месте блока —
   главный кабинет игры, уже вошедшим: одноразовый пропуск (POST /api/game/pass) кабинет меняет на свой вход
   (игра: web/cabinet/from-app/). Пропуска нет (кабинет не связан с игрой, нет сети) — кабинет как есть. */

export const MAIN_CABINET = 'https://game.coreviaflow.com/cabinet/';

export async function toMainMenu(e) {
  e?.preventDefault();
  const link = e?.currentTarget;
  link?.classList.add('is-going'); // подсветка держится, пока берём пропуск; вернулись «назад» — гаснет
  addEventListener('pageshow', () => link?.classList.remove('is-going'), { once: true });
  let code = null;
  try { code = (await request('/api/game/pass', { body: {} }))?.code || null; } catch { /* откроем без пропуска */ }
  location.href = code ? `${MAIN_CABINET}#pass=${encodeURIComponent(code)}` : MAIN_CABINET;
}

/** «Имя • № N» — одной строкой. */
export const nameLine = (name, no) => h('span', { class: 'main-who__line' },
  h('span', { class: 'main-who__name' }, name),
  no ? h('span', { class: 'main-who__no' }, `• № ${no}`) : null);

/** Золотая строка «← В главное меню». */
export const goLine = () => h('span', { class: 'main-who__go' },
  h('span', { class: 'main-who__arrow', 'aria-hidden': 'true' }, '←'), t('settings.mainMenu'));

/** Блок целиком: [фото] «Имя • № N» / «← В главное меню». photo — узел фото или null. */
export function mainWho({ photo = null, name, no, cls = '' }) {
  return h('a', { class: `main-who ${cls}`.trim(), href: MAIN_CABINET, onclick: toMainMenu, 'aria-label': t('settings.mainMenu') },
    photo,
    h('span', { class: 'main-who__text' }, nameLine(name, no), goLine()));
}
