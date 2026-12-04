import { getLang } from '../core/i18n.js';

/* Тексты озвучки на трёх языках (владелец 29.11.2026: «чтобы текст читал сам телефон: включил книжку и слушаешь»).
   Слова нейтральные к полу. */
const TX = {
  ru: {
    listen: 'Слушать',
    fromMark: 'с закладки',
    play: 'Продолжить',
    pause: 'Пауза',
    prev: 'Предыдущий абзац',
    next: 'Следующий абзац',
    speed: 'Скорость чтения',
    stop: 'Остановить чтение',
    bar: 'Чтение вслух',
    noVoice: 'В телефоне нет голоса для этого языка. Скачай его в настройках телефона: «Синтез речи».',
    fallback: 'Украинского голоса в этом устройстве нет — читаю русским. Украинский можно скачать в настройках: «Синтез речи» (телефон) или «Речь» (Windows).',
    openSettings: 'Открыть настройки',
    noSpeech: 'Этот браузер не умеет читать вслух. Открой приложение в Chrome, Safari или Edge.',
    oldApp: 'Чтобы приложение читало вслух, обнови его: Настройки → «Виджет и будильник» → «Обновить приложение».',
    failed: 'Телефон не смог прочитать текст. Проверь в настройках телефона «Синтез речи».',
  },
  ua: {
    listen: 'Слухати',
    fromMark: 'із закладки',
    play: 'Продовжити',
    pause: 'Пауза',
    prev: 'Попередній абзац',
    next: 'Наступний абзац',
    speed: 'Швидкість читання',
    stop: 'Зупинити читання',
    bar: 'Читання вголос',
    noVoice: 'У телефоні немає голосу для цієї мови. Завантаж його в налаштуваннях телефону: «Синтез мовлення».',
    fallback: 'Українського голосу в цьому пристрої немає — читаю російським. Український можна завантажити в налаштуваннях: «Синтез мовлення» (телефон) або «Мовлення» (Windows).',
    openSettings: 'Відкрити налаштування',
    noSpeech: 'Цей браузер не вміє читати вголос. Відкрий застосунок у Chrome, Safari чи Edge.',
    oldApp: 'Щоб застосунок читав уголос, онови його: Налаштування → «Віджет і будильник» → «Оновити застосунок».',
    failed: 'Телефон не зміг прочитати текст. Перевір у налаштуваннях телефону «Синтез мовлення».',
  },
  en: {
    listen: 'Listen',
    fromMark: 'from the bookmark',
    play: 'Continue',
    pause: 'Pause',
    prev: 'Previous paragraph',
    next: 'Next paragraph',
    speed: 'Reading speed',
    stop: 'Stop reading',
    bar: 'Reading aloud',
    noVoice: 'The phone has no voice for this language. Download one in the phone settings: “Text-to-speech”.',
    fallback: 'There is no Ukrainian voice on this device — reading with a Russian one. You can download Ukrainian in settings: “Text-to-speech” (phone) or “Speech” (Windows).',
    openSettings: 'Open settings',
    noSpeech: 'This browser cannot read aloud. Open the app in Chrome, Safari or Edge.',
    oldApp: 'To have the app read aloud, update it: Settings → “Widget and alarm” → “Update the app”.',
    failed: 'The phone could not read the text. Check “Text-to-speech” in the phone settings.',
  },
};

export const LT = () => TX[getLang()] || TX.ua;
export const ALL = TX; // для проверок: одинаковые ключи на всех языках
