import * as circles from '../circles/circles.js';
import * as anketa from '../anketa/data.js';
import { choices } from '../love/love.js';
import { read } from '../core/store.js';

/* «ОБЩИЕ АНКЕТЫ» ПАРЫ — ДАННЫЕ (владелец 04.12.2026: «если они объединились в пару и проголосовали, мужчина и женщина,
   у них должно быть показано, что они выбрали вместе, что не вместе»; «общее должно быть: Пифагор, Ладини, Human Design»).

   В связанной паре каждый кладёт в контур пары копию своего (правит только автор — сервер, OWN_KINDS):
     birth    — данные рождения из «Единой анкеты» { date, time, city } → карты союза двоих;
     lovelang — языки любви { me, me2, him, him2 }: свой (по своей анкете) и как я вижу партнёра;
     chakra   — чек-лист «7 чакр в паре», блок «У вас дома» { now } (в паре — при любом режиме).
   id записи — короткая метка участника. Ничего не изменилось — ничего не шлём. «Единая анкета» сверяется на сервере
   (/api/gsl/anketa/results → pair), «Интим 18⁺» — своими записями (intim/map.js); здесь их только показываем. */

export const KINDS = { birth: 'birth', love: 'lovelang', chakra: 'chakra' };
const CHAKRA_KEY = 'chakra-test';

export function pairNow() {
  const p = circles.pair();
  return p && circles.isComplete(p) ? p : null;
}

/** Своё: { birth, love, chakra } — null там, где пока пусто. */
export function mine() {
  const date = anketa.get('birth.date') || '';
  const birth = date ? { date, time: anketa.get('birth.time') || '', city: anketa.get('birth.city') || null } : null;
  const c = choices();
  const love = c.me || c.him ? { me: c.me, me2: c.me2, him: c.him, him2: c.him2 } : null;
  // В паре «У вас дома» виден при любом режиме (chakra-check/check.js → paired): уходит, если хоть что-то отвечено
  const st = read(CHAKRA_KEY, null);
  const answered = Array.isArray(st?.now) && st.now.some((c) => [...(c?.p1 || []), ...(c?.place || []), ...(c?.p2 || [])].some((v) => v != null && v !== ''));
  const chakra = answered ? { now: st.now } : null;
  return { birth, love, chakra };
}

/** Положить своё в пару — зовётся при каждой сборке экрана (main.js → context), как календарь цикла. */
export function share() {
  const p = pairNow();
  if (!p) return;
  const id = circles.short(p.me);
  const m = mine();
  for (const [key, kind] of Object.entries(KINDS)) {
    const had = circles.item(p.id, kind, id);
    if (!m[key]) {
      // Новый браузер: анкета ещё не пришла с сервера — пусто здесь не значит «стёрто», запись в паре остаётся (398)
      if (key === 'birth' && !anketa.known()) continue;
      if (had) circles.drop(p.id, kind, id);
      continue;
    }
    // Порядок полей не важен: с сервера запись приходит переставленной (circles.sameData)
    if (!circles.sameData(had?.data, m[key])) circles.put(p.id, kind, id, m[key]);
  }
}

/** Данные партнёра одного вида (key из KINDS) или null. */
export function theirs(key) {
  const p = pairNow();
  if (!p) return null;
  return circles.items(p.id, KINDS[key]).find((x) => x.author !== p.me)?.data || null;
}

export const partnerName = () => {
  const p = pairNow();
  return p ? circles.partnerOf(p)?.name || '' : '';
};

/** Партнёр для «Карт рождения»: раздел «Пара», без крестика (данные — его собственные, из его анкеты). */
export function chartsPartner() {
  const p = pairNow();
  if (!p) return null;
  const b = theirs('birth');
  return { id: 'pair', name: partnerName(), role: 'partner', date: b?.date || '', time: b?.time || '', city: b?.city || null, fromPair: true };
}

/* ---------- Сверка ---------- */

/** Языки любви: совпало ли то, как человек видит себя, с тем, как его видит партнёр.
    self — [главный, второй] по своей анкете, seen — как видит второй. 'same' — главный совпал, 'near' — есть общий
    из двух, 'apart' — разные, null — данных пока мало. */
export function loveMatch(self, seen) {
  const a = self.filter(Boolean);
  const b = seen.filter(Boolean);
  if (!a.length || !b.length) return null;
  if (a[0] === b[0]) return 'same';
  return a.some((k) => b.includes(k)) ? 'near' : 'apart';
}

/** Чек-лист чакр: ответы двоих «У вас дома» по вопросам — [{ chakra, items: [{ q, part, mine, theirs, same }] }].
    sections — анкета с сервера (help → surveys → группа с check). Вопрос входит, когда ответили оба. */
export function chakraPairs(sections, a, b) {
  if (!Array.isArray(a?.now) || !Array.isArray(b?.now)) return [];
  return sections.map((s, ci) => {
    const x = a.now[ci] || {};
    const y = b.now[ci] || {};
    const items = [];
    s.p1.forEach((q, j) => {
      if (q.score?.off || x.p1?.[j] === 'X' || y.p1?.[j] === 'X') return; // вопрос снят или «не про нас»
      if (q.score?.home && x.place?.[j] && y.place?.[j]) items.push({ q, j, part: 'place', mine: x.place[j], theirs: y.place[j], same: x.place[j] === y.place[j] });
      if (x.p1?.[j] && y.p1?.[j]) items.push({ q, j, part: 'p1', mine: x.p1[j], theirs: y.p1[j], same: x.p1[j] === y.p1[j] });
    });
    s.p2.items.forEach((q, k) => {
      const m = x.p2?.[k];
      const t = y.p2?.[k];
      if (typeof m === 'boolean' && typeof t === 'boolean') items.push({ q, j: k, part: 'p2', mine: m, theirs: t, same: m === t });
    });
    return { chakra: s, items };
  }).filter((c) => c.items.length);
}
