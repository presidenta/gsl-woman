/* ПОДСЧЁТ анкеты «Чек-лист: 7 чакр в паре». Коды ответов — с сервера, у каждого вопроса (planner/server/src/gsl/
   chakra-test/score.js): ok — как должно быть, m — перекос у него, w — у неё, mw — у обоих, pair — у пары, null — в
   подсчёт не идёт. Перекос по чакре — с порога (threshold, 2 балла). Строки «now» и «par» считаются раздельно.
   Ответ X — «вопрос не про нас» («Детей пока нет», «Рядом не было»): ни балла, ни места в счёте «5 из 9». */

const POINTS = { m: ['man'], w: ['woman'], mw: ['man', 'woman'], pair: ['pair'] };
export const WHO = ['man', 'woman', 'pair'];
export const SKIP = 'X';

/** Баллы одной строки одной чакры. s — чакра с сервера (p1[i].score, p2.who); got — ответы строки:
    { p1: ['M'|'W'|'B'|'N'|'X'], place: ['his'|…] (жильё), p2: [true|false|'X'] }. */
export function points(s, got = {}) {
  const sum = { man: 0, woman: 0, pair: 0, answered: 0 };
  const add = (code) => { for (const k of POINTS[code] || []) sum[k] += 1; };
  s.p1.forEach((q, i) => {
    const sc = q.score || {};
    if (sc.off) return; // вопрос больше не задаётся
    const place = got.place?.[i];
    if (sc.home && place && place in sc.place) { sum.answered += 1; add(sc.place[place]); }
    if (sc.home && place === 'apart') return; // живут отдельно — кто платит, не спрашиваем
    const a = got.p1?.[i];
    if (['M', 'W', 'B', 'N'].includes(a) && a in sc) { sum.answered += 1; add(sc[a]); }
  });
  (got.p2 || []).forEach((yes) => {
    if (yes === true || yes === false) sum.answered += 1;
    if (yes === true) add(s.p2.who);
  });
  return sum;
}

/** Сколько вопросов строки отвечено: { done, all }. Вопрос с X — в счёт не идёт вовсе; жильё — один вопрос. */
export function progress(s, got = {}) {
  let done = 0;
  let all = 0;
  s.p1.forEach((q, i) => {
    if (q.score?.off || got.p1?.[i] === SKIP) return;
    all += 1;
    if (got.p1?.[i] != null || (q.score?.home && got.place?.[i] === 'apart')) done += 1;
  });
  s.p2.items.forEach((q, k) => {
    if (got.p2?.[k] === SKIP) return;
    all += 1;
    if (typeof got.p2?.[k] === 'boolean') done += 1;
  });
  return { done, all };
}

/** Хватает ли ответов для вывода: половина вопросов (28.12.2026: раньше «в балансе» появлялось после одного). */
export const enough = ({ done, all }) => done > 0 && done * 2 >= all;

/** Тревожный знак в «У вас дома»: отмечено запугивание, контроль трат, давление деньгами или ревность (score.alarm). */
export const alarmed = (s, got = {}) => s.p1.some((q, i) => q.score?.alarm && ['M', 'W', 'B'].includes(got.p1?.[i]));

/** Чей перекос: список 'man' | 'woman' | 'pair' с порога; пусто — в балансе; ничего не отвечено — null. */
export function leanOf(p, threshold = 2) {
  if (!p.answered) return null;
  return WHO.filter((k) => p[k] >= threshold);
}

/** Сравнение строк чакры: repeat (тот же перекос — who), swap (у родителей был у другого), own (у родителей был, у вас —
    в балансе), nothing (оба в балансе). null — одна из строк пуста или у родителей баланс, а у вас перекос. */
export function compare(now, par) {
  if (!now || !par) return null;
  const repeat = now.filter((k) => par.includes(k));
  if (repeat.length) return { kind: 'repeat', who: repeat };
  if (par.length && now.length) return { kind: 'swap', par, now };
  if (par.length) return { kind: 'own' };
  return now.length ? null : { kind: 'nothing' };
}
