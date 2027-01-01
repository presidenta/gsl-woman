import * as data from './data.js';
import * as settings from '../settings/settings.js';
import { isoDate, programDay, weekOf } from '../core/dates.js';
import { sourceWeek } from '../program/index.js';

/* ЧТО ПОДСКАЗАТЬ ОТКРЫТЬ (владелец 02.12.2026: «рекомендуем к открытию… но вы можете выбрать любой раздел»; «неделя про
   деньги — открываются «Деньги и роли в паре», а не случайная глава»). Порядок: договор и стоп-слово
   (OPEN_FIRST); потом замки, где совпали слова с темой текущей недели (название недели и её заданий против «что внутри» замка — about с сервера); потом — по профилю:
   «В поиске» — «Первое свидание» и вопросы; дальше — по порядку разделов. */

/** Открывать первым — всем (владелец 29.12.2026: договор и стоп-слово «больше для игр и для всего остального… поставь его
    просто первым, и рекомендацию, чтобы его открывали первым»; замок остаётся). */
export const OPEN_FIRST = 'intim.safety';

/** Он первый и в своём разделе списка замков. */
export const firstOnTop = (list) => [...list].sort((a, b) => (b.id === OPEN_FIRST) - (a.id === OPEN_FIRST));

const FIRST = { single: ['meet', 'questions'], dating: ['meet', 'questions'] };

/** Основы слов (первые 5 букв слов от 5 букв): «деньги», «денежный» → «деньг» / «денеж» — грубо, но без словаря. */
const stems = (text) => new Set((String(text || '').toLowerCase().match(/[a-zа-яёіїєґ’']{5,}/g) || []).map((w) => w.slice(0, 5)));

/** Слова текущей недели квеста: название и задания. */
export function weekText() {
  const s = settings.get();
  if (!s.startDate) return '';
  const day = programDay(s.startDate, isoDate());
  // По-русски на любом языке приложения: слова замков (about) сервер шлёт по-русски
  const week = sourceWeek('ru', weekOf(Math.max(1, day)));
  return [week?.title, ...(week?.tasks || []).map((t) => t?.title || t?.name)].filter(Boolean).join(' ');
}

/** До трёх закрытых замков для подсказки. */
export function recommended(profile, text = weekText()) {
  const want = stems(text);
  const order = FIRST[profile] || [];
  const score = (l) => [...stems(l.about || l.title)].filter((w) => want.has(w)).length;
  const rank = (l) => (order.includes(l.section) ? order.indexOf(l.section) : order.length);
  return data.catalog()
    .filter((l) => !data.unlocked(l.id))
    .map((l, i) => ({ l, s: score(l), r: rank(l), i }))
    .sort((a, b) => (b.l.id === OPEN_FIRST) - (a.l.id === OPEN_FIRST) || b.s - a.s || a.r - b.r || a.i - b.i)
    .slice(0, 3)
    .map((x) => x.l);
}
