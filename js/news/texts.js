/* Надписи новостей (README.md) на трёх языках. Язык — из <html lang>, как у анкет и замков. */
import { anketaLang } from '../anketa/texts.js';

const RU = {
  clear: 'Очистить',
  history: 'История',
  back: 'Новые',
  historyTitle: 'История — все новости',
  cleared: 'Экран чист. Всё, что было, — в «Истории».',
  clearedToast: 'Очищено — всё в «Истории»',
  recommend: 'Рекомендуем открыть: {list}.',
  chat: 'Новые сообщения в чате: {n} — открыть',
  'act.keys': 'Открыть ключом',
  title: 'Новости',
  empty: 'Пока новостей нет. Здесь будет всё, что тебе открылось, и новое в приложении.',
  key: 'Ты заработала ключ! Открой им любой замок — нажми на ключ.',
  keyMan: 'Ты заработал ключ! Открой им любой замок — нажми на ключ.',
  opened: 'Тебе открыто: {title}',
  open: 'Новости — есть новое',
  link: 'Открыть ссылку',
};
const UA = {
  clear: 'Очистити',
  history: 'Історія',
  back: 'Нові',
  historyTitle: 'Історія — усі новини',
  cleared: 'Екран чистий. Усе, що було, — в «Історії».',
  clearedToast: 'Очищено — усе в «Історії»',
  recommend: 'Радимо відкрити: {list}.',
  chat: 'Нові повідомлення в чаті: {n} — відкрити',
  'act.keys': 'Відкрити ключем',
  title: 'Новини',
  empty: 'Поки новин немає. Тут буде все, що тобі відкрилося, і нове в застосунку.',
  key: 'Ти заробила ключ! Відкрий ним будь-який замок — натисни на ключ.',
  keyMan: 'Ти заробив ключ! Відкрий ним будь-який замок — натисни на ключ.',
  opened: 'Тобі відкрито: {title}',
  open: 'Новини — є нове',
  link: 'Відкрити посилання',
};
const EN = {
  clear: 'Clear',
  history: 'History',
  back: 'New',
  historyTitle: 'History — all news',
  cleared: 'The screen is clear. Everything is in “History”.',
  clearedToast: 'Cleared — everything is in “History”',
  recommend: 'We recommend opening: {list}.',
  chat: 'New messages in the chat: {n} — open',
  'act.keys': 'Open with a key',
  title: 'News',
  empty: 'No news yet. Everything that opens for you and what is new in the app will be here.',
  key: 'You have earned a key! Open any lock with it — tap the key.',
  keyMan: 'You have earned a key! Open any lock with it — tap the key.',
  opened: 'Opened for you: {title}',
  open: 'News — something new',
  link: 'Open the link',
};

export const PACKS = { ru: RU, ua: UA, en: EN };

export function nt(key, vars = {}) {
  const v = PACKS[anketaLang()][key] ?? RU[key];
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
