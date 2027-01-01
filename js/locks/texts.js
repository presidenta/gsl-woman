/* Надписи ключей и замков (README.md) на трёх языках. Язык — из <html lang>, как у анкет. */
import { anketaLang } from '../anketa/texts.js';

const RU = {
  // Разделы списка ключей
  'section.surveys': 'Анкеты',
  'section.goals': 'Мои цели',
  'section.letters': 'Письмо себе в будущее',
  'section.redflag': 'Красный флаг',
  'section.meet': 'Первое свидание',
  'section.questions': 'Вопросы',
  'section.compliments': 'Комплименты',
  'section.kids': 'Дети',
  'section.archive': 'Тайный архив',
  'section.charts': 'Карты рождения',
  'section.intim': 'Интим 18⁺',
  keys: 'Ключи',
  keysTitle: 'Твои ключи: {n}',
  keysLead: 'Ключ даётся за каждый рабочий день квеста: отмечаешь задание дня — ключ твой. За неделю — до 5 ключей, дни 6 и 7 — выходные, без ключа. Заработанные ключи не сгорают. Каждым ключом открываешь один замок — любой, какой хочешь.',
  keysNone: 'Ключей пока нет. Отметь задание дня — и получишь ключ: по одному за каждый рабочий день, до 5 в неделю.',
  recommend: 'Рекомендуем открыть',
  openFirst: 'Советуем открыть первым: договор и стоп-слово нужны для игр и всего остального.',
  recommendNote: 'Это подсказка — открыть можно любой замок.',
  all: 'Все замки',
  openWith: 'Открыть ключом',
  lockedHint: 'Ключ — за каждый рабочий день квеста',
  opened: 'Замок открыт: {title}',
  noKeys: 'Ключей нет — отметь задание рабочего дня, и ключ твой',
  offline: 'Нужен интернет — попробуй ещё раз, когда появится сеть.',
  allOpen: 'Все замки открыты.',
  openMark: 'Замок открыт',
  trial: 'Сейчас всё открыто — это тестовый режим: ключи уже копятся и открывают замки. Когда начнётся настоящий квест, ключи и замки начнутся с нуля.',
};

const UA = {
  // Разделы списка ключей
  'section.surveys': 'Анкети',
  'section.goals': 'Мої цілі',
  'section.letters': 'Лист собі в майбутнє',
  'section.redflag': 'Червоний прапор',
  'section.meet': 'Перше побачення',
  'section.questions': 'Запитання',
  'section.compliments': 'Компліменти',
  'section.kids': 'Діти',
  'section.archive': 'Таємний архів',
  'section.charts': 'Карти народження',
  'section.intim': 'Інтим 18⁺',
  keys: 'Ключі',
  keysTitle: 'Твої ключі: {n}',
  keysLead: 'Ключ дається за кожен робочий день квесту: позначаєш завдання дня — ключ твій. За тиждень — до 5 ключів, дні 6 і 7 — вихідні, без ключа. Зароблені ключі не згорають. Кожним ключем відкриваєш один замок — будь-який, який хочеш.',
  keysNone: 'Ключів поки немає. Познач завдання дня — і отримаєш ключ: по одному за кожен робочий день, до 5 на тиждень.',
  recommend: 'Радимо відкрити',
  openFirst: 'Радимо відкрити першим: домовленість і стоп-слово потрібні для ігор і всього іншого.',
  recommendNote: 'Це підказка — відкрити можна будь-який замок.',
  all: 'Усі замки',
  openWith: 'Відкрити ключем',
  lockedHint: 'Ключ — за кожен робочий день квесту',
  opened: 'Замок відкрито: {title}',
  noKeys: 'Ключів немає — познач завдання робочого дня, і ключ твій',
  offline: 'Потрібен інтернет — спробуй ще раз, коли з’явиться мережа.',
  allOpen: 'Усі замки відкрито.',
  openMark: 'Замок відкрито',
  trial: 'Зараз усе відкрито — це тестовий режим: ключі вже накопичуються й відкривають замки. Коли почнеться справжній квест, ключі й замки почнуться з нуля.',
};

const EN = {
  // Разделы списка ключей
  'section.surveys': 'Questionnaires',
  'section.goals': 'My goals',
  'section.letters': 'A letter to my future self',
  'section.redflag': 'Red flag',
  'section.meet': 'First date',
  'section.questions': 'Questions',
  'section.compliments': 'Compliments',
  'section.kids': 'Children',
  'section.archive': 'Secret archive',
  'section.charts': 'Birth charts',
  'section.intim': 'Intimacy 18⁺',
  keys: 'Keys',
  keysTitle: 'Your keys: {n}',
  keysLead: 'You get a key for every working day of the quest: mark the task of the day — and the key is yours. Up to 5 keys a week; days 6 and 7 are days off, without a key. The keys you have earned never expire. Each key opens one lock — any one you like.',
  keysNone: 'No keys yet. Mark the task of the day — and you will get a key: one for every working day, up to 5 a week.',
  recommend: 'We recommend opening',
  openFirst: 'We recommend opening this first: you need the agreement and the safe word for the games and everything else.',
  recommendNote: 'This is a hint — you can open any lock.',
  all: 'All locks',
  openWith: 'Open with a key',
  lockedHint: 'A key — for every working day of the quest',
  opened: 'Lock opened: {title}',
  noKeys: 'No keys — mark the task of a working day, and the key is yours',
  offline: 'You need the internet — try again when there is a connection.',
  allOpen: 'All locks are open.',
  openMark: 'Lock open',
  trial: 'Everything is open now — this is test mode: keys already add up and open locks. When the real quest begins, keys and locks start from zero.',
};

export const PACKS = { ru: RU, ua: UA, en: EN };

export function lt(key, vars = {}) {
  const v = PACKS[anketaLang()][key] ?? RU[key];
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

export const ltHas = (key) => key in RU;
