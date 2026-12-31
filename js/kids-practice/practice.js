/* ПРАКТИКИ ПО КНИГЕ «ПЯТЬ ПУТЕЙ К СЕРДЦУ РЕБЁНКА» — данные (владелец 29.11.2026: «практики в детских кабинетах
   обязательно: сосуд от 0 до 10, выбор из двух, лестница гнева»; «чтобы два родителя видели и совместно работали
   с ребёнком — обязательно»).

   Общие записи семьи (circles/, вид kp) — видят и правят оба родителя, на любом устройстве. Сервер принимает записи
   любого вида, правка сервера не нужна. Записи:
     сосуд   — id v-ребёнок-неделя            { kid, type: 'vessel', week, value: 0…10, by } — одна на неделю, общая;
     наш час — id h-ребёнок-неделя-родитель   { kid, type: 'hour', week, by } — у каждого родителя свой час;
     выбор   — id kc-…                        { kid, type: 'choice', lang, at, by } — каждый выбор ребёнка.
   Неделя — дата её понедельника (ГГГГ-ММ-ДД, по местному времени). by — участник семьи, кто отметил. */

export const KIND = 'kp';
export const LANGS = ['touch', 'words', 'time', 'gifts', 'help'];

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Понедельник недели даты (ГГГГ-ММ-ДД). */
export function weekOf(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return iso(d);
}

/** Понедельники n прошлых недель — от ближней к дальней (без текущей). */
export function pastWeeks(n, date = new Date()) {
  const out = [];
  const [y, m, d] = weekOf(date).split('-').map(Number);
  for (let i = 1; i <= n; i++) out.push(iso(new Date(y, m - 1, d - 7 * i)));
  return out;
}

/* ---------- Чтение (записи — api.items('kp')) ---------- */

const ofKid = (records, kid, type) => records.filter((r) => r.data?.kid === kid && r.data?.type === type);

/** Сосуд недели: { value, by } или null. */
export function vesselOf(records, kid, week) {
  const r = ofKid(records, kid, 'vessel').find((x) => x.data.week === week);
  return r ? { value: r.data.value, by: r.data.by } : null;
}

/** Кто из родителей отметил «наш час» в эту неделю. */
export const hourBy = (records, kid, week) => ofKid(records, kid, 'hour').filter((x) => x.data.week === week).map((x) => x.data.by);

/** Сколько из последних 4 недель (с текущей) у родителя был «наш час». */
export function hoursLast4(records, kid, member, date = new Date()) {
  const weeks = [weekOf(date), ...pastWeeks(3, date)];
  return weeks.filter((w) => hourBy(records, kid, w).includes(member)).length;
}

/** Выборы ребёнка по порядку. */
export const choicesOf = (records, kid) => ofKid(records, kid, 'choice').sort((a, b) => String(a.data.at).localeCompare(String(b.data.at)));

/** Сколько раз выбран каждый язык. */
export function countsOf(choices) {
  const c = Object.fromEntries(LANGS.map((l) => [l, 0]));
  for (const x of choices) if (x.data.lang in c) c[x.data.lang]++;
  return c;
}

/** Языки-лидеры (при равенстве — несколько); пусто, если выборов нет. */
export function leadersOf(choices) {
  const c = countsOf(choices);
  const max = Math.max(...Object.values(c));
  return max ? LANGS.filter((l) => c[l] === max) : [];
}

/* ---------- Запись (api — familyApi семьи) ---------- */

export function setVessel(api, kid, value, date = new Date()) {
  const week = weekOf(date);
  const v = Math.max(0, Math.min(10, Math.round(Number(value))));
  api.put(KIND, `v-${kid}-${week}`, { kid, type: 'vessel', week, value: v, by: api.me });
}

/** «Мой час с ребёнком на этой неделе был» — отметить или снять. */
export function toggleHour(api, kid, date = new Date()) {
  const week = weekOf(date);
  const id = `h-${kid}-${week}-${api.me}`;
  if (hourBy(api.items(KIND), kid, week).includes(api.me)) api.drop(KIND, id);
  else api.put(KIND, id, { kid, type: 'hour', week, by: api.me });
}

export function addChoice(api, kid, lang, date = new Date()) {
  if (!LANGS.includes(lang)) return;
  api.put(KIND, api.newId('kc'), { kid, type: 'choice', lang, at: date.toISOString(), by: api.me });
}

/** Отменить свой последний выбор (чужой не трогаем). */
export function undoChoice(api, kid) {
  const mine = choicesOf(api.items(KIND), kid).filter((x) => x.data.by === api.me);
  const last = mine[mine.length - 1];
  if (last) api.drop(KIND, last.id);
}

/** Есть ли у меня выборы, которые можно отменить. */
export const hasMyChoice = (records, kid, me) => choicesOf(records, kid).some((x) => x.data.by === me);
