import { h } from '../core/dom.js';
import { at, supportText } from './texts.js';

/* СОВПАДЕНИЯ СРАЗУ, ПО МЕРЕ ОТВЕТОВ (владелец 28.12.2026: «всё, что он заполняет, сразу показывает совпадение или
   несовпадение… и что именно»). Заполняющий по чужой ссылке видит отметку прямо под своим ответом и счёт вверху анкеты —
   и гость (public.js), и участник (screens/anketa/). Итог присылает сервер и только по вопросам, на которые человек уже
   ответил (planner gsl/anketa/compare.js → onlyMine); у вопросов в форме — data-q, тот же ключ, что у строк итога. */

const KINDS = ['together', 'tryIt', 'talk', 'info'];

function marksOf(result) {
  const map = new Map();
  const put = (row, kind) => { if (row.key) map.set(row.key, [...(map.get(row.key) || []), { ...row, kind }]); };
  for (const b of result?.blocks || []) {
    for (const kind of KINDS) for (const row of b[kind] || []) put(row, kind);
    for (const row of b.support || []) put(row, row.kind);
  }
  return map;
}

const answer = (v) => at('answer')[v] || v;
function text(m, them) {
  const word = at(`live.${m.kind}`);
  if (m.dir) return `${supportText(m, them)} — ${word}`;
  return m.kind === 'together' || m.theirs == null ? word : `${word} · ${them}: ${answer(m.theirs)}`;
}

/** Поставить отметки под вопросами; прежние — снять. */
export function paintLive(root, result, them) {
  const marks = marksOf(result);
  for (const node of root.querySelectorAll('[data-q]')) {
    node.querySelector(':scope > .anketa-live')?.remove();
    const list = marks.get(node.dataset.q);
    if (!list) continue;
    const chip = node.classList.contains('anketa-check');
    node.append(h('span', { class: 'anketa-live', dataset: { kind: list[0].kind } },
      ...list.map((m) => h('span', { class: 'anketa-live__row' }, chip ? at(`live.${m.kind}`) : text(m, them)))));
  }
}

/** Счёт вверху анкеты: «С Аней: совпало 4 · попробовать 1 · обсудить 2»; общего ещё нет — слова, чего ждём. */
export function liveBar(result, them) {
  const t = result?.totals;
  const some = t && result.blocks.some((b) => !b.pending && !b.locked);
  return h('p', { class: 'anketa-live-bar', role: 'status' }, some ? at('live.bar', { name: them, a: t.together, b: t.tryIt, c: t.talk }) : at('live.wait', { name: them }));
}

/** Строка согласия — до первого вопроса и у кнопки «Хорошо» (слова владельца 28.12.2026). */
export const consentLine = (first = true) => h('p', { class: 'anketa-consent' }, h('b', {}, at('consent')), first ? ` ${at('consentFirst')}` : null);
