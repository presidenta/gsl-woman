/* ПОРЯДОК АНКЕТ (README.md). Все анкеты видны всем; FREE открыты всегда, остальные — под замком surveys.<id>,
   открываются ключом (владелец 16.12.2026). */
export const FREE = ['anketa', 'deal', 'chakra', 'love'];

/* Главная анкета, за ней «Честный тест» (id deal) и «7 чакр в паре» (владелец 28.12.2026), дальше — как было: языки любви,
   от себя к паре и детям. */
export const ORDER = {
  woman: ['anketa', 'deal', 'chakra', 'love', 'wishes', 'wifemom', 'about', 'energy', 'storm', 'lovetie', 'queen'],
  man: ['anketa', 'deal', 'chakra', 'love', 'energy', 'about', 'lovetie'],
  // «Счёт доверия ребёнка» — не анкета, а отметки недели: живёт в «Детях» (kids-guide, 18.12.2026)
};

/* «Жена или только мама?» — для тех, у кого есть муж или пара: у профиля «в поиске» её нет. */
const SKIP = { single: ['wifemom'] };

/* Анкеты о детях — тем, у кого они есть (28.12.2026; «Для мам сыновей» — 29.12). Прячутся, только если человек сам ответил,
   что детей нет. */
const KIDS = ['wifemom', 'lovetie', 'queen'];

/** Анкеты части и профиля по порядку: [id]. part — 'woman' | 'man'; childless — детей нет; keep(id) — уже начата или
    открыта ключом: остаётся. */
export function surveysOrder(part, profile, { childless = false, keep = () => false } = {}) {
  return (ORDER[part] || ORDER.woman).filter((id) => !(SKIP[profile] || []).includes(id) && !(childless && KIDS.includes(id) && !keep(id)));
}
