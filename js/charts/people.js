import { read, write } from '../core/store.js';

/* ЛЮДИ ДЛЯ КАРТ (владелец 26.11.2026): «один раз вносятся данные в программу»; плюс партнёр, партнёры по бизнесу, дети —
   «столько, сколько нужно», расчёты сохраняются. «Я» — из «Единой анкеты партнёра» (данные рождения), остальные — список
   на телефоне (ключ charts-people): { id, name, role, date, time, city: { text, tz } }. */
const KEY = 'charts-people';
/* Роли (они же разделы: пара, друзья, бизнес, родные, дети, другие — владелец 27.11.2026). Подписи ролей, разделов и
   «пары / в дружбе / в бизнесе» — на трёх языках в screens/charts/texts.js (сборка 218). */
export const ROLES = ['partner', 'friend', 'business', 'family', 'child', 'other'];

export const list = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);

/** p.noName — подпись «без имени» на языке экрана. */
export function add(p) {
  const item = { id: `p${Date.now().toString(36)}`, name: String(p.name || '').trim().slice(0, 40) || p.noName || '—', role: ROLES.includes(p.role) ? p.role : 'other', date: p.date || '', time: p.time || '', city: p.city || null };
  // Пришёл по ссылке «Карты рождения и языки любви» (js/share/) — чтобы второй раз не добавить того же человека
  if (p.shareId) item.shareId = p.shareId;
  write(KEY, [...list(), item]);
  return item;
}

/** Правка записи (владелец 25.12.2026: «можно редактировать этот раздел»): имя, дата, время, город и раздел
    («переводить из пары в друзья или в любой другой раздел»); id прежний. Раздел не прислан или неизвестный — прежний.
    Пустое имя — снова «без имени» на языке экрана. */
export function update(id, p) {
  let item = null;
  write(KEY, list().map((x) => {
    if (x.id !== id) return x;
    item = { ...x, name: String(p.name || '').trim().slice(0, 40) || p.noName || '—', role: ROLES.includes(p.role) ? p.role : x.role, date: p.date || '', time: p.time || '', city: p.city || null };
    return item;
  }));
  return item;
}

export const remove = (id) => write(KEY, list().filter((p) => p.id !== id));

/** Данные над расчётом: «Имя · 26.10.1990 · 14:30 · Киев»; noDate — «дата не указана» на языке экрана. */
export function dataLine(p, noDate) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.date || '');
  const city = p.city && typeof p.city === 'object' ? p.city.text : p.city;
  return [p.name, d ? `${d[3]}.${d[2]}.${d[1]}` : noDate, p.time || null, city || null].filter(Boolean).join(' · ');
}
