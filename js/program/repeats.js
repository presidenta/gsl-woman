/* ПОВТОР ПО ГРАФИКУ (владелец 15.11.2026: «если она раз в полгода выйдет из машины или скажет сексуальным голосом —
   забудет; повторение — мать учения»). У задания с сервера — ритм task.repeat (planner/server/src/gsl/repeat.js):
     month — раз в месяц (через 4 недели), two — раз в два месяца (8), three — раз в три месяца (12).
   Навык возвращается в неделю, когда с его недели прошло ровно столько (и дальше — так же по кругу).
   Дни повторов — 4-й и 5-й (владелец 23.12.2026: «рассредоточим между 4 и 5 днём, равномерно»): все навыки недели
   выстраиваются по важности (раз в месяц → два → три) и раздаются по очереди — первый в 4-й день, второй в 5-й,
   третий снова в 4-й… Так главные есть в оба дня. Не больше трёх за день — чтобы день остался лёгким.
   Ничего не хранит: всё считается из номера недели. */

export const INTERVAL_WEEKS = { month: 4, two: 8, three: 12 };
const ORDER = ['month', 'two', 'three'];
export const MAX_PER_DAY = 3;
/** Дни недели, в которые возвращаются навыки. */
export const REPEAT_DAYS = [4, 5];

/**
 * Навыки, к которым пора вернуться на неделе week: [{ task, fromWeek, tier }], главные — первыми.
 * weeks — недели программы (week 1 — weeks[0]).
 */
export function dueRepeats(weeks, week) {
  const seen = new Set();
  const out = [];
  weeks.forEach((w, i) => {
    const fromWeek = i + 1;
    if (fromWeek >= week) return;
    // Второе задание дня (поле second недели, js/task-more/) повторяется так же, как задания недели
    for (const task of [...(w.tasks || []), ...(w.second ? [w.second] : [])]) {
      const step = INTERVAL_WEEKS[task.repeat];
      if (!step || (week - fromWeek) % step !== 0 || seen.has(task.title)) continue;
      seen.add(task.title);
      out.push({ task, fromWeek, tier: task.repeat });
    }
  });
  out.sort((a, b) => ORDER.indexOf(a.tier) - ORDER.indexOf(b.tier) || a.fromWeek - b.fromWeek);
  return out;
}

/** Навыки дня n недели week: в 4-й день — 1-й, 3-й, 5-й из очереди, в 5-й — 2-й, 4-й, 6-й; в остальные дни — ничего. */
export function repeatsForDay(weeks, week, n, max = MAX_PER_DAY) {
  const slot = REPEAT_DAYS.indexOf(n);
  if (slot < 0) return [];
  return dueRepeats(weeks, week).filter((_, k) => k % REPEAT_DAYS.length === slot).slice(0, max);
}
