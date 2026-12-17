/* ПОРЯДОК АНКЕТ (README.md). Все анкеты видны всем; FREE открыты всегда, остальные — под замком surveys.<id>,
   открываются ключом (владелец 16.12.2026). */
export const FREE = ['love', 'anketa', 'chakra'];

/* Главное — первым: языки любви, единая анкета партнёра, дальше от себя к паре и детям. */
export const ORDER = {
  woman: ['love', 'anketa', 'chakra', 'wishes', 'honest', 'wifemom', 'about', 'energy', 'storm', 'lovetie', 'queen'],
  man: ['love', 'anketa', 'chakra', 'energy', 'honest', 'about', 'lovetie'],
  // «Счёт доверия ребёнка» — не анкета, а отметки недели: живёт в «Детях» (kids-guide, 18.12.2026)
};

/* «Жена или только мама?» — для тех, у кого есть муж или пара: у профиля «в поиске» её нет. */
const SKIP = { single: ['wifemom'] };

/** Анкеты части и профиля по порядку: [id]. part — 'woman' | 'man'. */
export function surveysOrder(part, profile) {
  return (ORDER[part] || ORDER.woman).filter((id) => !(SKIP[profile] || []).includes(id));
}
