import { h } from '../core/dom.js';
import { weekOf, pastWeeks } from '../kids-practice/practice.js';
import { whisperText } from './texts.js';

/* ШЁПОТ НА НОЧЬ, ПОХВАЛА, «ОТЛОЖИТЕ ДЕЛА» — по идеям книги Ольги Валяевой «Предназначение быть мамой» (README.md).
   Владелец 11.12.2026: «шёпот спящему ребёнку — конкретные примеры; похвала девочкам за качества, мальчикам за
   поступки — как именно хвалить; если есть в книге — дословно, если нет — подумать и добавить».
   У каждого ребёнка в кабинете родителя — раскрывающийся блок рядом с практиками по Чепмену. Отметки — общие записи
   семьи (circles/, вид kw), оба родителя видят свои и чужие:
     шёпот — id w-ребёнок-день-родитель { kid, type: 'whisper', day, by } — каждый вечер у каждого родителя свой;
     день «Отложите дела» — id p-ребёнок-неделя-родитель { kid, type: 'pause', week, by }. */

export const KIND = 'kw';
const pad = (n) => String(n).padStart(2, '0');
const dayIso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const mine = (records, kid, type, key, value, me) => records.some((r) => r.data?.kid === kid && r.data?.type === type && r.data?.[key] === value && r.data?.by === me);

/** Сколько вечеров из последних 7 (с сегодняшним) родитель шептал. */
export function whispers7(records, kid, me, date = new Date()) {
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - i);
    if (mine(records, kid, 'whisper', 'day', dayIso(d), me)) n++;
  }
  return n;
}

/** Сколько из последних 4 недель (с текущей) был день «Отложите дела». */
export function pauses4(records, kid, me, date = new Date()) {
  return [weekOf(date), ...pastWeeks(3, date)].filter((w) => mine(records, kid, 'pause', 'week', w, me)).length;
}

/** Отметить или снять: сегодня шептал(а). */
export function toggleWhisper(api, kid, date = new Date()) {
  const day = dayIso(date);
  const id = `w-${kid}-${day}-${api.me}`;
  if (mine(api.items(KIND), kid, 'whisper', 'day', day, api.me)) api.drop(KIND, id);
  else api.put(KIND, id, { kid, type: 'whisper', day, by: api.me });
}

/** Отметить или снять: день «Отложите дела» на этой неделе был. */
export function togglePause(api, kid, date = new Date()) {
  const week = weekOf(date);
  const id = `p-${kid}-${week}-${api.me}`;
  if (mine(api.items(KIND), kid, 'pause', 'week', week, api.me)) api.drop(KIND, id);
  else api.put(KIND, id, { kid, type: 'pause', week, by: api.me });
}

const quote = (text, T) => h('figure', { class: 'kw-quote' }, h('blockquote', {}, text), h('figcaption', {}, T.source));
const list = (items) => h('ul', { class: 'kw-list' }, ...items.map((x) => h('li', {}, x)));

/** Блок ребёнка. api — familyApi семьи. */
export function kidWhisper(ctx, api, kid) {
  const part = globalThis.document?.documentElement?.dataset.side === 'man' ? 'man' : 'woman';
  const T = whisperText(ctx.lang, part);
  const A = T.author;
  if (!A) return null; // слова автора ещё едут с сервера
  const records = api.items(KIND);
  const today = dayIso();
  const whispered = mine(records, kid.id, 'whisper', 'day', today, api.me);
  const paused = mine(records, kid.id, 'pause', 'week', weekOf(), api.me);
  const redo = (fn) => () => { fn(); ctx.rerender(); };

  return h('details', { class: 'kp kw' },
    h('summary', { class: 'kid-sub kp__summary' }, T.title),
    // 1. Шёпот спящему ребёнку
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.whisperTitle),
      h('p', { class: 'faint' }, T.whisperLead),
      quote(T.whisperQuote, T),
      h('p', { class: 'kw-cap' }, T.phrasesTitle),
      h('ol', { class: 'kw-phrases' }, ...A.phrases.map((p) => h('li', {},
        h('b', {}, `«${p.text}»`),
        p.girl !== p.text ? h('span', { class: 'kw-girl' }, ` ${T.daughter} «${p.girl}»`) : null,
        h('span', { class: 'faint kw-when' }, ` — ${p.when}`)))),
      h('button', { type: 'button', class: `btn ${whispered ? 'btn--gold' : 'btn--ghost'} kp__btn`, onclick: redo(() => toggleWhisper(api, kid.id)) },
        whispered ? T.whisperDone : T.whisperMark),
      h('p', { class: 'faint kp__meta' }, T.whisperCount.replace('{n}', whispers7(records, kid.id, api.me)))),
    // 2. Похвала
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.praiseTitle),
      h('p', { class: 'kw-cap' }, T.girlTitle), list(A.girl), quote(A.girlQuote, T),
      h('p', { class: 'kw-cap faint' }, T.girlMoreTitle), list(T.girlMore),
      h('p', { class: 'kw-cap' }, T.boyTitle), list(A.boy), quote(A.boyQuote, T),
      h('p', { class: 'kw-cap faint' }, T.boyMoreTitle), list(T.boyMore),
      h('p', { class: 'gold-text' }, T.loveNote)),
    // 3. День «Отложите свои дела»
    h('div', { class: 'kp__part' },
      h('h5', { class: 'kp__title' }, T.pauseTitle),
      h('p', { class: 'faint' }, T.pauseLead),
      quote(A.pauseQuote, T),
      h('button', { type: 'button', class: `btn ${paused ? 'btn--gold' : 'btn--ghost'} kp__btn`, onclick: redo(() => togglePause(api, kid.id)) },
        paused ? T.pauseDone : T.pauseMark),
      h('p', { class: 'faint kp__meta' }, T.pauseCount.replace('{n}', pauses4(records, kid.id, api.me)))),
    h('p', { class: 'kp__meta' }, h('a', { class: 'kp-read', href: '#/check?id=trust' }, T.trust)));
}
