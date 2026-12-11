import { programDay, weekOf, isoDate } from '../core/dates.js';

/* ПОРЯДОК АНКЕТ (README.md). Владелец 11.12.2026: «уже идёт перегруз по анкетам открытым — человек будет теряться;
   выбрать самые топовые 1, 2, 3 — открыты, все остальные закрыты и открываются по прохождению недели».

   Правило: сначала открыты три первые анкеты своей части; за каждую пройденную неделю квеста открывается следующая по
   порядку. Неделя пройдена — в ней 4 дня из 7 с записью задания дня (journal, ключ entries) — больше половины. Анкета,
   которую человек уже начал заполнять, остаётся открытой. Администратор видит всё. Здесь только расчёт, без экрана. */

export const START_OPEN = 3;
export const DAYS_FOR_WEEK = 4;

/* Очередь: главное — первым. «Пять языков любви» — на них стоят дела дня; «Единая анкета партнёра» — основа пары;
   третьей у неё — желания, у него — силы. Дальше — от себя к паре и детям. */
export const ORDER = {
  woman: ['love', 'anketa', 'wishes', 'honest', 'wifemom', 'about', 'energy', 'storm', 'lovetie', 'trust', 'queen', 'chakra'],
  man: ['love', 'anketa', 'energy', 'honest', 'about', 'lovetie', 'trust', 'chakra'],
};

/* «Жена или только мама?» — для тех, у кого есть муж или пара: у профиля «в поиске» её в очереди нет. */
const SKIP = { single: ['wifemom'] };

/** Даты (ГГГГ-ММ-ДД) с записью задания дня. */
export function doneDays(entries) {
  const out = new Set();
  for (const e of Array.isArray(entries) ? entries : []) if (e?.createdAt) out.add(isoDate(new Date(e.createdAt)));
  return out;
}

/** Сколько недель квеста пройдено и сколько дней с заданием в текущей неделе: { weeks, now, week }. */
export function weeksDone(entries, startIso, todayIso = isoDate()) {
  if (!startIso) return { weeks: 0, now: 0, week: 0 };
  const today = programDay(startIso, todayIso);
  if (today < 1) return { weeks: 0, now: 0, week: 0 };
  const week = weekOf(today);
  const per = new Map();
  for (const iso of doneDays(entries)) {
    const d = programDay(startIso, iso);
    if (d < 1 || d > today) continue;
    const w = weekOf(d);
    per.set(w, (per.get(w) || 0) + 1);
  }
  let weeks = 0;
  for (const n of per.values()) if (n >= DAYS_FOR_WEEK) weeks += 1;
  return { weeks, now: per.get(week) || 0, week };
}

/** Какие анкеты открыты: { order: [id] — очередь этой части и профиля, open: Set(id), next: id | null, now, need }.
    part — 'woman' | 'man'; profile — профиль отношений; used(id) — анкета уже начата; admin — видит всё. */
export function surveysOpen({ part, profile, entries, startIso, todayIso, used = () => false, admin = false }) {
  const order = (ORDER[part] || ORDER.woman).filter((id) => !(SKIP[profile] || []).includes(id));
  const { weeks, now } = weeksDone(entries, startIso, todayIso);
  const count = admin ? order.length : START_OPEN + weeks;
  const open = new Set(order.slice(0, count));
  for (const id of order) if (used(id)) open.add(id);
  const next = order.find((id) => !open.has(id)) || null;
  return { order, open, next, now, need: DAYS_FOR_WEEK };
}
