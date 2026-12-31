import { isoDate, addDays, atTime } from '../core/dates.js';
import { t, getLang } from '../core/i18n.js';
import { until } from '../access/access.js';

/* РЕДКИЕ НАПОМИНАНИЯ (владелец 31.12.2026): мягко позвать того, кто не заходил неделю, и предупредить о конце
   доступа три дня подряд: за 3, за 2 и за 1 день (01.01.2027). Ставятся вперёд вместе с расписанием на неделю (server.js, native/): человек зашёл — расписание новое, и
   приглашение само отодвинулось. Приглашений два — на 8-й и 14-й день; дальше приложение молчит; красной метки у них нет (soft). Продлили доступ или
   заходили с другого устройства — сервер в час отправки сверит и не пришлёт (planner src/gsl/reminders/care.js). */
const AWAY = [8, 14];
const ENDS = [3, 2, 1];
const DAY = 86_400_000;

export function careItems(settings, now = new Date(), end = until()) {
  if (!settings?.startDate) return [];
  const at = (date) => atTime(date, settings.times.morning);
  const item = (key, date, title, body) => ({ key: `gsl-woman:${key}`, at: at(date).toISOString(), title, body, target: '#/today', soft: key.startsWith('return') });
  const items = AWAY.map((n, i) => item(`return:${n}`, addDays(isoDate(now), n),
    settings.name ? t('notice.care.waitNamed', { name: settings.name }) : t('notice.care.wait'), t(`notice.care.wait${i + 1}`)));
  if (typeof end === 'number') {
    const day = new Date(end - 1).toLocaleDateString({ ua: 'uk', en: 'en-GB' }[getLang()] || 'ru', { day: 'numeric', month: 'long' });
    for (const n of ENDS) items.push(item(`access:${n}`, isoDate(new Date(end - n * DAY)), t(`notice.care.access${n}`), t('notice.care.accessBody', { date: day })));
  }
  return items.filter((x) => new Date(x.at) > now && (typeof end !== 'number' || new Date(x.at) < end));
}
