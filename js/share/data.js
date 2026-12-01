import { request } from '../account/session.js';
import { linkUrl as anketaLink } from '../anketa/data.js';

/* Данные анкеты «Карты рождения и языки любви» по ссылке (README.md): своя постоянная ссылка, ответы людей, разделы.
   Сервер — planner gsl/share/routes.js (/api/gsl/share/…). Ссылка у человека одна: сервер всякий раз отдаёт ту же. */

const KIND = 'about';

/** Разделы ответов — как у людей в «Картах рождения» (charts/people.js → ROLES); новые — в «Других». */
export const GROUPS = ['partner', 'friend', 'business', 'family', 'child', 'other'];

/** Адрес страницы гостя: тот же сайт, что у «Единой анкеты», страница share.html. */
export const linkUrl = (token) => anketaLink(token).replace('anketa.html', 'share.html');

/** Моя постоянная ссылка. */
export async function link() {
  const { token } = await request(`/api/gsl/share/${KIND}/link`, { body: {} });
  return linkUrl(token);
}

export const answers = async () => (await request(`/api/gsl/share/${KIND}/answers`)).answers || [];
export const group = (id, grp) => request(`/api/gsl/share/answers/${id}/group`, { body: { group: grp } });
export const hide = (id) => request(`/api/gsl/share/answers/${id}/hide`, { body: {} });
