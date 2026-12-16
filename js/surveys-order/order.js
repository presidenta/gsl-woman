/* ПОРЯДОК АНКЕТ (README.md). Здесь только порядок: все анкеты своей части открыты всем, участнику — так же, как
   администратору (владелец 16.12.2026: «чтобы участник видел все разделы точно так же, как и администратор»). */

/* Главное — первым: языки любви, единая анкета партнёра, дальше от себя к паре и детям. */
export const ORDER = {
  woman: ['love', 'anketa', 'wishes', 'honest', 'wifemom', 'about', 'energy', 'storm', 'lovetie', 'trust', 'queen', 'chakra'],
  man: ['love', 'anketa', 'energy', 'honest', 'about', 'lovetie', 'trust', 'chakra'],
};

/* «Жена или только мама?» — для тех, у кого есть муж или пара: у профиля «в поиске» её нет. */
const SKIP = { single: ['wifemom'] };

/** Анкеты части и профиля по порядку: [id]. part — 'woman' | 'man'. */
export function surveysOrder(part, profile) {
  return (ORDER[part] || ORDER.woman).filter((id) => !(SKIP[profile] || []).includes(id));
}
