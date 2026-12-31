import { getLang } from '../core/i18n.js';

/* СРОКИ ЦЕЛЕЙ (владелец 02.12.2026, сборка 284): папки «Мои цели» — неделя, месяц, 3 месяца, полгода, год, 3, 5 и
   10 лет; у каждой свой замок (js/locks/, goal.<срок>). Открытая папка остаётся открытой, цель в ней обновляется
   (на неделю — каждую неделю новая). Цель без срока (до 284) — в папке «на год». Надписи — здесь, на трёх языках. */

export const HORIZONS = ['week', 'month', '3m', '6m', '1y', '3y', '5y', '10y'];

export const horizonOf = (g) => (HORIZONS.includes(g?.horizon) ? g.horizon : '1y');

const T = {
  ru: { week: 'Цель на неделю', month: 'Цель на месяц', '3m': 'Цель на 3 месяца', '6m': 'Цель на полгода', '1y': 'Цель на год',
    '3y': 'Цель на 3 года', '5y': 'Цель на 5 лет', '10y': 'Цель на 10 лет', pick: 'Срок цели',
    locked: 'Папки целей открываются ключами: открой ключом любую — и пиши в неё цель.' },
  ua: { week: 'Мета на тиждень', month: 'Мета на місяць', '3m': 'Мета на 3 місяці', '6m': 'Мета на пів року', '1y': 'Мета на рік',
    '3y': 'Мета на 3 роки', '5y': 'Мета на 5 років', '10y': 'Мета на 10 років', pick: 'Строк мети',
    locked: 'Папки цілей відкриваються ключами: відкрий ключем будь-яку — і пиши в неї мету.' },
  en: { week: 'Goal for the week', month: 'Goal for the month', '3m': 'Goal for 3 months', '6m': 'Goal for half a year',
    '1y': 'Goal for the year', '3y': 'Goal for 3 years', '5y': 'Goal for 5 years', '10y': 'Goal for 10 years', pick: 'Goal term',
    locked: 'Goal folders open with keys: open any one with a key — and write a goal in it.' },
};

export const hzt = (key) => (T[getLang()] || T.ru)[key] ?? T.ru[key];
