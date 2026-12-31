import { getLang } from '../core/i18n.js';

/* Слова окна «Стереть все мои данные» — общие для обеих частей и здесь, а не в js/texts/: нужны раз в жизни, на первый
   экран не грузятся. Слова только положительные, как во всём приложении (владелец 12.11.2026). */
const T = {
  ru: {
    title: 'Стереть все данные в квесте?',
    text: 'Навсегда сотрутся и на телефоне, и на сервере: записи и отметки, фото, цели и голос, письма, календарь, ответы анкет, карты, настройки.\n\nОстанутся: кабинет и вход, билеты, ключи и открытые разделы, общие записи пары и семьи и то, что уже отправлено другим людям. В зашифрованных ночных копиях сервера прежние записи ещё хранятся.',
    yes: 'Стереть навсегда',
    offline: 'Сервер пока молчит. На телефоне всё осталось: подключись к интернету и повтори.',
    fail: 'Стирание остановилось. На телефоне всё осталось: попробуй ещё раз.',
    done: 'Готово: данные стёрты на телефоне и на сервере',
  },
  ua: {
    title: 'Стерти всі дані у квесті?',
    text: 'Назавжди зітруться і на телефоні, і на сервері: записи й позначки, фото, цілі та голос, листи, календар, відповіді анкет, карти, налаштування.\n\nЗалишаться: кабінет і вхід, квитки, ключі та відкриті розділи, спільні записи пари й родини і те, що вже надіслано іншим людям. У зашифрованих нічних копіях сервера попередні записи ще зберігаються.',
    yes: 'Стерти назавжди',
    offline: 'Сервер поки мовчить. На телефоні все залишилося: підключися до інтернету й повтори.',
    fail: 'Стирання зупинилося. На телефоні все залишилося: спробуй ще раз.',
    done: 'Готово: дані стерто на телефоні й на сервері',
  },
  en: {
    title: 'Erase all your quest data?',
    text: 'This will be erased forever, on the phone and on the server: entries and marks, photos, goals and voice, letters, calendar, questionnaire answers, charts, settings.\n\nThis stays: your account and sign-in, tickets, keys and opened sections, entries shared with your partner and family, and anything already sent to other people. Encrypted nightly server backups still keep the earlier entries.',
    yes: 'Erase forever',
    offline: 'The server is silent for now. Everything is still on the phone: connect to the internet and try again.',
    fail: 'The erasing stopped. Everything is still on the phone: please try again.',
    done: 'Done: your data is erased on the phone and on the server',
  },
};

export const et = (key) => (T[getLang()] || T.ru)[key];
