/* Надписи ключей и замков (README.md) на трёх языках. Язык — из <html lang>, как у анкет. */
import { anketaLang } from '../anketa/texts.js';

const RU = {
  keys: 'Ключи',
  keysTitle: 'Твои ключи: {n}',
  keysLead: 'Ключ даётся за 2 дня квеста подряд: отмечаешь задание дня — и через день ключ твой. Каждым ключом открываешь один замок — любой, какой хочешь.',
  keysNone: 'Ключей пока нет. Отметь задание дня два дня подряд — и получишь ключ.',
  streak: 'Дней квеста подряд к следующему ключу: {n} из 2',
  recommend: 'Рекомендуем открыть',
  recommendNote: 'Это подсказка — открыть можно любой замок.',
  all: 'Все замки',
  openWith: 'Открыть ключом',
  lockedHint: 'Ключ — за 2 дня квеста подряд',
  opened: 'Замок открыт: {title}',
  noKeys: 'Ключей нет — отметь задание дня два дня подряд',
  offline: 'Нужен интернет — попробуй ещё раз, когда появится сеть.',
  allOpen: 'Все замки открыты.',
  openMark: 'Замок открыт',
  trial: 'Сейчас всё открыто — это пробный режим: ключи уже копятся и открывают замки. Когда начнётся настоящий квест, ключи и замки начнутся с нуля.',
};

const UA = {
  keys: 'Ключі',
  keysTitle: 'Твої ключі: {n}',
  keysLead: 'Ключ дається за 2 дні квесту поспіль: позначаєш завдання дня — і через день ключ твій. Кожним ключем відкриваєш один замок — будь-який, який хочеш.',
  keysNone: 'Ключів поки немає. Познач завдання дня два дні поспіль — і отримаєш ключ.',
  streak: 'Днів квесту поспіль до наступного ключа: {n} з 2',
  recommend: 'Радимо відкрити',
  recommendNote: 'Це підказка — відкрити можна будь-який замок.',
  all: 'Усі замки',
  openWith: 'Відкрити ключем',
  lockedHint: 'Ключ — за 2 дні квесту поспіль',
  opened: 'Замок відкрито: {title}',
  noKeys: 'Ключів немає — познач завдання дня два дні поспіль',
  offline: 'Потрібен інтернет — спробуй ще раз, коли з’явиться мережа.',
  allOpen: 'Усі замки відкрито.',
  openMark: 'Замок відкрито',
  trial: 'Зараз усе відкрито — це пробний режим: ключі вже накопичуються й відкривають замки. Коли почнеться справжній квест, ключі й замки почнуться з нуля.',
};

const EN = {
  keys: 'Keys',
  keysTitle: 'Your keys: {n}',
  keysLead: 'You get a key for 2 quest days in a row: mark the task of the day — and the next day the key is yours. Each key opens one lock — any one you like.',
  keysNone: 'No keys yet. Mark the task of the day two days in a row — and you will get a key.',
  streak: 'Quest days in a row towards the next key: {n} of 2',
  recommend: 'We recommend opening',
  recommendNote: 'This is a hint — you can open any lock.',
  all: 'All locks',
  openWith: 'Open with a key',
  lockedHint: 'A key — for 2 quest days in a row',
  opened: 'Lock opened: {title}',
  noKeys: 'No keys — mark the task of the day two days in a row',
  offline: 'You need the internet — try again when there is a connection.',
  allOpen: 'All locks are open.',
  openMark: 'Lock open',
  trial: 'Everything is open now — this is a trial mode: keys already add up and open locks. When the real quest begins, keys and locks start from zero.',
};

export const PACKS = { ru: RU, ua: UA, en: EN };

export function lt(key, vars = {}) {
  const v = PACKS[anketaLang()][key] ?? RU[key];
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
