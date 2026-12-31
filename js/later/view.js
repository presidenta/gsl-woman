import { h, add } from '../core/dom.js';
import { getLang } from '../core/i18n.js';

/* Пока раздел грузится (доли секунды) и если не вышло: нет сети, а копии на устройстве ещё нет. */
const T = {
  ru: { wait: 'Открываю раздел…', fail: 'Раздел откроется, как только появится интернет.', again: 'Открыть ещё раз' },
  ua: { wait: 'Відкриваю розділ…', fail: 'Розділ відкриється, щойно з’явиться інтернет.', again: 'Відкрити ще раз' },
  en: { wait: 'Opening the section…', fail: 'The section will open as soon as there is internet.', again: 'Open again' },
};

const BOOKS = { ru: 'Книги появятся здесь, как только будет интернет.', ua: 'Книжки з’являться тут, щойно буде інтернет.', en: 'The books will appear here as soon as there is internet.' };
const CARD = { ru: 'Расшифровка загружается. Нужен интернет.', ua: 'Розшифровка завантажується. Потрібен інтернет.', en: 'The reading is loading. Internet is needed.' };
/** Строка на месте книги ('books') или карты ('card'), пока их текста нет на телефоне. */
export const laterText = (what) => { const x = what === 'card' ? CARD : BOOKS; return x[getLang()] || x.ru; };

export function laterView(view, failed) {
  const x = T[getLang()] || T.ru;
  add(view, h('p', { class: 'card__text', role: 'status' }, failed ? x.fail : x.wait),
    // Перезагрузка, а не повтор импорта: Safari помнит неудачную загрузку модуля до перезагрузки страницы
    failed ? h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: () => location.reload() }, x.again) : null);
}
